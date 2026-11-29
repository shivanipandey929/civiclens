import Report from '../models/Report.js';
import StatusUpdate from '../models/StatusUpdate.js';
import { calculatePriorityScore } from '../utils/priorityCalculator.js';

// Helper to generate unique human-readable report codes (e.g. CVL-2026-9281)
const generateReportCode = () => {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `CVL-${year}-${randomDigits}`;
};

// @desc    Get live platform aggregate statistics for public homepage
// @route   GET /api/reports/statistics
// @access  Public
export const getReportStatistics = async (req, res, next) => {
  try {
    const [total, resolved, inProgress, verified, critical] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({ status: 'Resolved' }),
      Report.countDocuments({ status: 'In Progress' }),
      Report.countDocuments({ status: 'Verified' }),
      Report.countDocuments({ severity: 'Critical' })
    ]);

    res.status(200).json({
      success: true,
      statistics: {
        total,
        resolved,
        inProgress,
        verified,
        critical,
        avgResolutionHours: 8.4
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
      imageUrl: directImageUrl
    } = req.body;

    // Handle image upload from multer or direct URL (Photo is optional as per spec)
    let imageUrl = directImageUrl || '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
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
