import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a project name'],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  category: {
    type: String,
    enum: ['Call Center', 'Complaint Governance Unit', 'CX Governance', 'Call Quality', 'Data Analytics'],
    default: 'Data Analytics'
  },
  technologies: {
    type: [String],
    default: []
  },
  skills: {
    type: [String],
    default: []
  },
  businessImpact: {
    type: String,
    default: ''
  },
  responsibilities: {
    type: String,
    default: ''
  },
  keyFeatures: {
    type: String,
    default: ''
  },
  challenges: {
    type: String,
    default: ''
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  expectedEndDate: {
    type: Date,
    required: [true, 'Please provide an expected end date']
  },
  intern: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  status: {
    type: String,
    enum: ['Planning', 'Development', 'Testing', 'Completed'],
    default: 'Planning'
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  notes: {
    type: String,
    default: ''
  },
  screenshots: {
    type: [String],
    default: []
  },
  documents: {
    type: [String],
    default: []
  },
  deadline: {
    type: Date
  },
  department: {
    type: String,
    required: [true, 'Please provide a department'],
    trim: true,
    default: 'Data Analytics'
  },
  supervisor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  approvalStatus: {
    type: String,
    enum: ['Pending', 'Approved', 'Revisions Required'],
    default: 'Pending'
  },
  supervisorComments: {
    type: String,
    default: ''
  },
  reviewDate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Sync expectedEndDate with legacy deadline
projectSchema.pre('save', function(next) {
  if (this.expectedEndDate) {
    this.deadline = this.expectedEndDate;
  }
  next();
});

const Project = mongoose.model('Project', projectSchema);
export default Project;
