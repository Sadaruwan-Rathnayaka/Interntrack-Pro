import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  userName: {
    type: String,
    required: [true, 'Please provide the user name initiating the action'],
    trim: true
  },
  action: {
    type: String,
    required: [true, 'Please provide action description details'],
    trim: true
  },
  target: {
    type: String,
    required: [true, 'Please specify the target model item name'],
    trim: true
  },
  type: {
    type: String,
    enum: ['project_create', 'task_complete', 'comment_add', 'intern_join', 'other'],
    default: 'other'
  }
}, {
  timestamps: true
});

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
