import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      required: true,
      index: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    authorName: {
      type: String,
      required: true,
      trim: true
    },
    authorRole: {
      type: String,
      enum: ['citizen', 'admin', 'field'],
      default: 'citizen'
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      maxlength: [500, 'Comment cannot exceed 500 characters'],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

commentSchema.index({ report: 1, createdAt: 1 });

const Comment = mongoose.model('Comment', commentSchema);
export default Comment;
