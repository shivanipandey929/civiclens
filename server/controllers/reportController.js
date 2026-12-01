import Report from '../models/Report.js';
import StatusUpdate from '../models/StatusUpdate.js';
import Comment from '../models/Comment.js';
import Notification from '../models/Notification.js';
import { calculatePriorityScore } from '../utils/priorityCalculator.js';

// Helper to generate unique human-readable report codes (e.g. CVL-2026-9281)
const generateReportCode = () => {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `CVL-${year}-${randomDigits}`;
};

const MUMBAI_BOUNDS = {
  minLat: 18.89,
  maxLat: 19.27,
  minLng: 72.77,
  maxLng: 72.99
};

const isWithinMumbaiBounds = (lat, lng) =>
  lat >= MUMBAI_BOUNDS.minLat &&
  lat <= MUMBAI_BOUNDS.maxLat &&
  lng >= MUMBAI_BOUNDS.minLng &&
  lng <= MUMBAI_BOUNDS.maxLng;

// @desc    Get live platform aggregate statistics for homepage
// @route   GET /api/reports/statistics
// @access  Public
export const getReportStatistics = async (req, res, next) => {
  try {
    const [total, resolved, inProgress, verified, critical, resolvedDocs] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({ status: 'Resolved' }),
      Report.countDocuments({ status: 'In Progress' }),
      Report.countDocuments({ status: 'Verified' }),
      Report.countDocuments({ severity: 'Critical' }),
      Report.find({ status: 'Resolved', resolvedAt: { $exists: true } })
        .select('createdAt resolvedAt')
        .lean()
    ]);

    let avgResolutionHours = 0;
    if (resolvedDocs.length > 0) {
      const totalHours = resolvedDocs.reduce((acc, doc) => {
        const diff = new Date(doc.resolvedAt) - new Date(doc.createdAt);
        return acc + Math.max(0.5, diff / (1000 * 60 * 60));
      }, 0);
      avgResolutionHours = Math.round((totalHours / resolvedDocs.length) * 10) / 10;
    }

    res.status(200).json({
      success: true,
      statistics: {
        total,
        resolved,
        inProgress,
        verified,
        critical,
        avgResolutionHours
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new civic issue report
// @route   POST /api/reports
// @access  Private (Citizen/Authenticated)
export const createReport = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      severity,
      longitude,
      latitude,
      addressLabel,
      imageUrl: directImageUrl,
      imageBase64
    } = req.body;

    // Handle image upload from multer, base64 payload (capped at 5MB), or direct URL
    let imageUrl = directImageUrl || '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (imageBase64 && typeof imageBase64 === 'string') {
      if (!imageBase64.startsWith('data:image/')) {
        return res.status(400).json({
          success: false,
          message: 'Invalid image format. Only JPEG, PNG, and WebP images are allowed.'
        });
      }
      if (Buffer.byteLength(imageBase64, 'utf8') > 7 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          message: 'Uploaded image exceeds 5MB limit.'
        });
      }
      imageUrl = imageBase64;
    }

    if (!title || !description || !category || !severity || !addressLabel) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required fields: title, description, category, severity, address.'
      });
    }

    const lng = parseFloat(longitude);
    const lat = parseFloat(latitude);

    if (isNaN(lng) || isNaN(lat)) {
      return res.status(400).json({
        success: false,
        message: 'Valid geographical coordinates (latitude and longitude) are required.'
      });
    }

    if (!isWithinMumbaiBounds(lat, lng)) {
      return res.status(400).json({
        success: false,
        message: 'Report location must be inside the supported Mumbai coverage area (lat 18.89–19.27, lng 72.77–72.99).'
      });
    }

    // 1. Check nearby open reports in same category for corroboration bonus (within 500m)
    let nearbyCount = 0;
    try {
      nearbyCount = await Report.countDocuments({
        category,
        status: { $nin: ['Resolved', 'Rejected'] },
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [lng, lat]
            },
            $maxDistance: 500 // 500 meters
          }
        }
      });
    } catch (geoErr) {
      // Fallback if 2dsphere index query fails during initial startup
      nearbyCount = 0;
    }

    // 2. Compute Explainable Priority Score
    const priorityBreakdown = calculatePriorityScore({
      severity,
      createdAt: new Date(),
      nearbyCount
    });

    // 3. Create Report
    let reportCode = generateReportCode();
    // Ensure uniqueness
    let duplicateCode = await Report.findOne({ reportCode });
    while (duplicateCode) {
      reportCode = generateReportCode();
      duplicateCode = await Report.findOne({ reportCode });
    }

    const report = await Report.create({
      reportCode,
      title: title.trim(),
      description: description.trim(),
      category,
      severity,
      imageUrl,
      location: {
        type: 'Point',
        coordinates: [lng, lat]
      },
      addressLabel: addressLabel.trim(),
      status: 'Submitted',
      priorityScore: priorityBreakdown.totalScore,
      priorityBreakdown,
      createdBy: req.user._id
    });

    // 4. Automatically create initial status update
    await StatusUpdate.create({
      reportId: report._id,
      status: 'Submitted',
      note: 'Report registered successfully by citizen. Queued for municipal review.',
      visibility: 'public',
      updatedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully.',
      report
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List public reports with pagination and category/status/area filters
// @route   GET /api/reports
// @access  Public
export const getPublicReports = async (req, res, next) => {
  try {
    const {
      category,
      status,
      severity,
      search,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (severity && severity !== 'All') {
      query.severity = severity;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { addressLabel: { $regex: search, $options: 'i' } },
        { reportCode: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const sortOption = {};
    sortOption[sortBy] = order === 'asc' ? 1 : -1;

    const [reports, total] = await Promise.all([
      Report.find(query)
        .populate('createdBy', 'name') // Privacy: ONLY expose citizen name, NO email or phone!
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Report.countDocuments(query)
    ]);

    res.json({
      success: true,
      reports,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed single report with chronological status updates
// @route   GET /api/reports/:id
// @access  Public
export const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const report = await Report.findById(id).populate('createdBy', 'name');
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found.'
      });
    }

    // Determine if requester is admin/staff to show internal notes
    const isAdmin = req.user && ['admin', 'field'].includes(req.user.role);

    const updateQuery = { reportId: report._id };
    if (!isAdmin) {
      updateQuery.visibility = 'public';
    }

    const statusUpdates = await StatusUpdate.find(updateQuery)
      .populate('updatedBy', 'name role')
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      success: true,
      report,
      statusUpdates
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Find nearby open reports for duplicate warning check
// @route   GET /api/reports/nearby
// @access  Public
export const getNearbyReports = async (req, res, next) => {
  try {
    const { lat, lng, category, maxDistance = 250 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required to check nearby reports.'
      });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const distanceMeters = parseFloat(maxDistance);

    const query = {
      status: { $nin: ['Resolved', 'Rejected'] }
    };

    if (category && category !== 'All') {
      query.category = category;
    }

    let nearbyReports = [];

    try {
      nearbyReports = await Report.find({
        ...query,
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [longitude, latitude]
            },
            $maxDistance: distanceMeters
          }
        }
      })
        .select('reportCode title description category severity status addressLabel imageUrl location createdAt')
        .limit(5)
        .lean();
    } catch (geoError) {
      // Fallback calculation in case index isn't active
      const allOpen = await Report.find(query).limit(50).lean();
      nearbyReports = allOpen
        .filter((r) => {
          if (!r.location?.coordinates) return false;
          const [rLng, rLat] = r.location.coordinates;
          const distKm = getDistanceFromLatLonInKm(latitude, longitude, rLat, rLng);
          return distKm * 1000 <= distanceMeters;
        })
        .slice(0, 5);
    }

    res.json({
      success: true,
      count: nearbyReports.length,
      candidateDuplicates: nearbyReports
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports created by logged in citizen
// @route   GET /api/reports/my
// @access  Private (Citizen)
export const getMyReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ createdBy: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: reports.length,
      reports
    });
  } catch (error) {
    next(error);
  }
};

// Haversine distance helper for math fallback
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

// ==========================================
// STAGE 3 FUNCTIONALITY
// ==========================================

// @desc    Get comments for a report
// @route   GET /api/reports/:id/comments
// @access  Public
export const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ report: req.params.id })
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      success: true,
      count: comments.length,
      comments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment to a report
// @route   POST /api/reports/:id/comments
// @access  Private
export const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Comment text is required.' });
    }
    if (text.trim().length > 500) {
      return res.status(400).json({ success: false, message: 'Comment cannot exceed 500 characters.' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    const comment = await Comment.create({
      report: report._id,
      author: req.user._id,
      authorName: req.user.name,
      authorRole: req.user.role || 'citizen',
      text: text.trim()
    });

    // Notify report creator if someone else commented
    if (report.createdBy && report.createdBy.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: report.createdBy,
        report: report._id,
        type: 'comment',
        title: 'New Comment on Your Report',
        message: `${req.user.name} commented on "${report.title}".`
      }).catch(() => null);
    }

    res.status(201).json({
      success: true,
      comment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment
// @route   DELETE /api/reports/:id/comments/:commentId
// @access  Private (Owner or Admin)
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }

    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment.' });
    }

    await comment.deleteOne();

    res.json({
      success: true,
      message: 'Comment deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle "Me too" upvote on report
// @route   POST /api/reports/:id/upvote
// @access  Private
export const toggleUpvote = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    const userIdStr = req.user._id.toString();
    const existingIndex = (report.upvotes || []).findIndex(
      (id) => id.toString() === userIdStr
    );

    let upvoted = false;
    if (existingIndex > -1) {
      // Remove upvote
      report.upvotes.splice(existingIndex, 1);
      upvoted = false;
    } else {
      // Add upvote
      report.upvotes.push(req.user._id);
      upvoted = true;
    }

    report.upvoteCount = report.upvotes.length;

    // Recalculate priority score and breakdown with upvote corroboration bonus (+5 per vote, up to 25 pts)
    const baseBreakdown = calculatePriorityScore({
      severity: report.severity,
      createdAt: report.createdAt,
      nearbyCount: 0
    });

    const voteBonus = Math.min(report.upvoteCount * 5, 25);
    const totalScore = Math.min(baseBreakdown.severityPoints + baseBreakdown.agePoints + voteBonus, 100);

    const factors = [...(baseBreakdown.factors || [])];
    if (report.upvoteCount > 0) {
      factors.push(`+${voteBonus} pts: Corroborated by ${report.upvoteCount} citizen upvote(s)`);
    }

    report.priorityScore = totalScore;
    report.priorityBreakdown = {
      severityPoints: baseBreakdown.severityPoints,
      agePoints: baseBreakdown.agePoints,
      corroborationBonus: voteBonus,
      totalScore,
      factors
    };

    await report.save();

    res.json({
      success: true,
      upvoted,
      upvoteCount: report.upvoteCount,
      priorityScore: report.priorityScore,
      priorityBreakdown: report.priorityBreakdown
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Edit own report while status is Submitted
// @route   PATCH /api/reports/:id
// @access  Private (Report Owner)
export const editCitizenReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    if (report.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this report.' });
    }

    if (report.status !== 'Submitted') {
      return res.status(400).json({
        success: false,
        message: 'Report cannot be edited once verified or in progress.'
      });
    }

    const { title, description, category, severity } = req.body;
    if (title) report.title = title.trim();
    if (description) report.description = description.trim();
    if (category) report.category = category;
    if (severity) report.severity = severity;

    // Recalculate priority score
    const breakdown = calculatePriorityScore({
      severity: report.severity,
      createdAt: report.createdAt,
      nearbyCount: 0
    });
    report.priorityScore = breakdown.totalScore;
    report.priorityBreakdown = breakdown;

    await report.save();

    res.json({
      success: true,
      message: 'Report updated successfully.',
      report
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel own report while status is Submitted
// @route   DELETE /api/reports/:id
// @access  Private (Report Owner or Admin)
export const cancelCitizenReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    const isOwner = report.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this report.' });
    }

    if (report.status !== 'Submitted') {
      return res.status(400).json({
        success: false,
        message: 'Only pending submitted reports can be cancelled.'
      });
    }

    report.status = 'Rejected';
    await report.save();

    await StatusUpdate.create({
      reportId: report._id,
      status: 'Rejected',
      note: 'Report cancelled by citizen.',
      visibility: 'public',
      updatedBy: req.user._id
    });

    res.json({
      success: true,
      message: 'Report cancelled successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit feedback on resolved report
// @route   POST /api/reports/:id/feedback
// @access  Private (Citizen)
export const submitFeedback = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const numRating = parseInt(rating, 10);

    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5 stars.' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    if (report.status !== 'Resolved') {
      return res.status(400).json({ success: false, message: 'Feedback can only be submitted on resolved reports.' });
    }

    report.feedback = {
      rating: numRating,
      comment: (comment || '').trim(),
      submittedAt: new Date()
    };

    await report.save();

    res.json({
      success: true,
      message: 'Thank you for your feedback!',
      feedback: report.feedback
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reopen a resolved report
// @route   POST /api/reports/:id/reopen
// @access  Private (Citizen)
export const reopenReport = async (req, res, next) => {
  try {
    const { reason } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a reason for reopening.' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    if (report.status !== 'Resolved') {
      return res.status(400).json({ success: false, message: 'Only resolved reports can be reopened.' });
    }

    report.status = 'Under Review';
    report.reopenReason = reason.trim();
    report.reopenedAt = new Date();

    await report.save();

    await StatusUpdate.create({
      reportId: report._id,
      status: 'Under Review',
      note: `Report reopened by citizen. Reason: ${reason.trim()}`,
      visibility: 'public',
      updatedBy: req.user._id
    });

    res.json({
      success: true,
      message: 'Report reopened and queued for municipal review.',
      report
    });
  } catch (error) {
    next(error);
  }
};
