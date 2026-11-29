import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    reportCode: {
      type: String,
      unique: true,
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters']
    },
    description: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Potholes',
        'Garbage Accumulation',
        'Damaged Streetlights',
        'Water Leakage',
        'Drainage Issues',
        'Other'
      ],
      index: true
    },
    severity: {
      type: String,
      required: [true, 'Severity is required'],
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium'
    },
    imageUrl: {
      type: String,
      default: ''
    },
    // GeoJSON Point format: [longitude, latitude]
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
        required: true
      },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true
      }
    },
    addressLabel: {
      type: String,
      required: [true, 'Approximate address/landmark is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Verified', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Submitted',
      index: true
    },
    priorityScore: {
      type: Number,
      default: 25,
      min: 0,
      max: 100
    },
    priorityBreakdown: {
      severityPoints: { type: Number, default: 0 },
      agePoints: { type: Number, default: 0 },
      corroborationBonus: { type: Number, default: 0 },
      totalScore: { type: Number, default: 25 },
      factors: [{ type: String }]
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    assignedTo: {
      name: { type: String, default: '' },
      team: { type: String, default: '' },
      assignedAt: { type: Date },
      notes: { type: String, default: '' }
    },
    resolutionNotes: {
      type: String,
      default: ''
    },
    resolutionImageUrl: {
      type: String,
      default: ''
    },
    resolvedAt: {
      type: Date
    },
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    upvoteCount: {
      type: Number,
      default: 0
    },
    feedback: {
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String, default: '' },
      submittedAt: { type: Date }
    },
    reopenReason: {
      type: String,
      default: ''
    },
    reopenedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// 2dsphere index for GeoJSON spatial queries (nearby reports & duplicate detection)
reportSchema.index({ location: '2dsphere' });
reportSchema.index({ status: 1, category: 1 });
reportSchema.index({ createdAt: -1 });

const Report = mongoose.model('Report', reportSchema);
export default Report;
