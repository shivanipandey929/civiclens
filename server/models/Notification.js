import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      index: true
    },
    type: {
      type: String,
      enum: ['status_change', 'assignment', 'comment', 'resolved', 'system', 'feedback', 'upvote'],
      default: 'status_change'
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    read: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

notificationSchema.index({ recipient: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
