import Activity from '../models/Activity.js';

// @desc    Get all activity audits
// @route   GET /api/activities
// @access  Private
export const getActivities = async (req, res, next) => {
  try {
    const activities = await Activity.find({}).sort({ createdAt: -1 }).limit(30);
    res.json({
      success: true,
      count: activities.length,
      data: activities
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create system activity manual log
// @route   POST /api/activities
// @access  Private
export const createActivity = async (req, res, next) => {
  const { userName, action, target, type } = req.body;

  try {
    const activity = await Activity.create({
      userName: userName || req.user.name,
      action,
      target,
      type: type || 'other'
    });

    res.status(201).json({
      success: true,
      data: activity
    });
  } catch (error) {
    next(error);
  }
};
