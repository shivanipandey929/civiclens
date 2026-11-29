import mongoose from 'mongoose';

const statusUpdateSchema = new mongoose.Schema(
  {
    reportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      required: true,
      index: true
    },
    status: {
      type: String,
      required: true,
      enum: ['Submitted', 'Under Review', 'Verified', 'In Progress', 'Resolved', 'Rejected']
    },
    note: {
      type: String,
      required: [true, 'Status note is required'],
      trim: true,
      maxlength: [1000, 'Note cannot exceed 1000 characters']
    },
    visibility: {
      type: String,
      enum: ['public', 'internal'],
      default: 'public'
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

statusUpdateSchema.index({ reportId: 1, createdAt: 1 });

const StatusUpdate = mongoose.model('StatusUpdate', statusUpdateSchema);
export default StatusUpdate;
