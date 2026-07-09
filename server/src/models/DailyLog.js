import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  authorName: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const dailyLogSchema = new mongoose.Schema({
  intern: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please provide the intern user reference']
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Please provide the target project reference']
  },
  tasksDescription: {
    type: String,
    required: [true, 'Please provide details of the task description completed'],
    trim: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  hoursSpent: {
    type: Number,
    required: [true, 'Please specify hours logged spent on the task'],
    min: [0, 'Hours spent cannot be negative']
  },
  blockages: {
    type: String,
    trim: true,
    default: ''
  },
  attachment: {
    type: String, // Base64 data URI string representing images or PDF files
    default: ''
  },
  attachmentName: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  comments: [commentSchema]
}, {
  timestamps: true
});

const DailyLog = mongoose.model('DailyLog', dailyLogSchema);
export default DailyLog;
