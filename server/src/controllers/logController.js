import DailyLog from '../models/DailyLog.js';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';

// @desc    Get all daily logs
// @route   GET /api/logs
// @access  Private
export const getDailyLogs = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'intern') {
      query.intern = req.user._id;
    } else {
      if (req.query.internId) {
        query.intern = req.query.internId;
      }
    }

    if (req.query.projectId) {
      query.project = req.query.projectId;
    }

    const logs = await DailyLog.find(query)
      .populate('intern', 'name email avatar university')
      .populate('project', 'name category status progress department supervisor')
      .sort({ date: -1 });

    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a daily log
// @route   POST /api/logs
// @access  Private/Intern
export const createDailyLog = async (req, res, next) => {
  const { project, tasksDescription, hoursSpent, blockages, date, attachment, attachmentName } = req.body;

  try {
    const targetProject = await Project.findById(project);
    if (!targetProject) {
      res.status(404);
      throw new Error('Associated project not found');
    }

    if (req.user.role === 'intern' && String(targetProject.intern) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Forbidden: You can only file daily logs for projects assigned to you');
    }

    const log = await DailyLog.create({
      intern: req.user._id,
      project,
      tasksDescription,
      hoursSpent,
      blockages: blockages || '',
      date: date || new Date(),
      attachment: attachment || '',
      attachmentName: attachmentName || '',
      status: 'Pending'
    });

    const populatedLog = await log.populate([
      { path: 'intern', select: 'name email avatar university' },
      { path: 'project', select: 'name category status progress department supervisor' }
    ]);

    await Activity.create({
      userName: req.user.name,
      action: 'completed task',
      target: tasksDescription.length > 30 ? `${tasksDescription.substring(0, 30)}...` : tasksDescription,
      type: 'task_complete'
    });

    res.status(201).json({
      success: true,
      data: populatedLog
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update daily log parameters
// @route   PUT /api/logs/:id
// @access  Private
export const updateDailyLog = async (req, res, next) => {
  try {
    const log = await DailyLog.findById(req.params.id);

    if (!log) {
      res.status(404);
      throw new Error('Daily log entry not found');
    }

    if (req.user.role === 'intern' && String(log.intern) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Not authorized to edit this daily log');
    }

    const { tasksDescription, hoursSpent, blockages, date, attachment, attachmentName } = req.body;

    log.tasksDescription = tasksDescription || log.tasksDescription;
    log.hoursSpent = hoursSpent !== undefined ? hoursSpent : log.hoursSpent;
    log.blockages = blockages !== undefined ? blockages : log.blockages;
    log.date = date || log.date;
    log.attachment = attachment !== undefined ? attachment : log.attachment;
    log.attachmentName = attachmentName !== undefined ? attachmentName : log.attachmentName;
    
    // Reset status to pending on update
    log.status = 'Pending';

    await log.save();
    
    const populatedLog = await log.populate([
      { path: 'intern', select: 'name email avatar university' },
      { path: 'project', select: 'name category status progress department supervisor' }
    ]);

    res.json({
      success: true,
      data: populatedLog
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a daily log
// @route   DELETE /api/logs/:id
// @access  Private
export const deleteDailyLog = async (req, res, next) => {
  try {
    const log = await DailyLog.findById(req.params.id);

    if (!log) {
      res.status(404);
      throw new Error('Daily log entry not found');
    }

    if (req.user.role === 'intern' && String(log.intern) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Not authorized to delete this daily log');
    }

    await log.deleteOne();

    res.json({
      success: true,
      message: 'Daily log entry successfully deleted'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Review a daily log (Approve/Reject)
// @route   POST /api/logs/:id/review
// @access  Private/Supervisor/Coordinator
export const reviewDailyLog = async (req, res, next) => {
  try {
    const log = await DailyLog.findById(req.params.id);

    if (!log) {
      res.status(404);
      throw new Error('Daily log entry not found');
    }

    // Role verification
    if (req.user.role !== 'supervisor' && req.user.role !== 'coordinator') {
      res.status(403);
      throw new Error('Forbidden: Only supervisors and coordinators can review logs');
    }

    const { status, commentText } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      res.status(400);
      throw new Error('Status must be Approved or Rejected');
    }

    log.status = status;

    if (commentText) {
      log.comments.push({
        author: req.user._id,
        authorName: req.user.name,
        text: commentText
      });
    }

    await log.save();
    
    const populatedLog = await log.populate([
      { path: 'intern', select: 'name email avatar university' },
      { path: 'project', select: 'name category status progress department supervisor' }
    ]);

    await Activity.create({
      userName: req.user.name,
      action: `${status.toLowerCase()} work update of`,
      target: populatedLog.intern?.name || 'Intern',
      type: 'other'
    });

    res.json({
      success: true,
      data: populatedLog
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment to log
// @route   POST /api/logs/:id/comment
// @access  Private
export const addLogComment = async (req, res, next) => {
  try {
    const log = await DailyLog.findById(req.params.id);

    if (!log) {
      res.status(404);
      throw new Error('Daily log entry not found');
    }

    const { text } = req.body;

    if (!text) {
      res.status(400);
      throw new Error('Comment text is required');
    }

    log.comments.push({
      author: req.user._id,
      authorName: req.user.name,
      text
    });

    await log.save();
    
    const populatedLog = await log.populate([
      { path: 'intern', select: 'name email avatar university' },
      { path: 'project', select: 'name category status progress department supervisor' }
    ]);

    res.status(201).json({
      success: true,
      data: populatedLog
    });
  } catch (error) {
    next(error);
  }
};
