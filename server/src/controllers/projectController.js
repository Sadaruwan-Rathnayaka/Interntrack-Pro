import Project from '../models/Project.js';
import User from '../models/User.js';
import Activity from '../models/Activity.js';

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { technologies: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } }
      ];
    }

    const projects = await Project.find(query)
      .populate('intern', 'name email avatar university')
      .populate('supervisor', 'name email avatar role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Private
export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('intern', 'name email avatar university')
      .populate('supervisor', 'name email avatar role');

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res, next) => {
  const { 
    name, 
    description, 
    category, 
    technologies,
    skills,
    businessImpact,
    responsibilities,
    keyFeatures,
    challenges,
    startDate,
    expectedEndDate,
    intern, 
    priority, 
    status,
    progress, 
    department, 
    supervisor,
    notes,
    screenshots,
    documents
  } = req.body;

  try {
    if (intern) {
      const internUser = await User.findById(intern);
      if (!internUser || internUser.role !== 'intern') {
        res.status(400);
        throw new Error('Assigned user must be a registered intern');
      }
    }

    if (supervisor) {
      const supervisorUser = await User.findById(supervisor);
      if (!supervisorUser || supervisorUser.role !== 'supervisor') {
        res.status(400);
        throw new Error('Assigned user must be a registered supervisor');
      }
    }

    let initialProgress = progress !== undefined ? Number(progress) : 0;
    let initialStatus = status || 'Planning';
    if (initialProgress === 100) {
      initialStatus = 'Completed';
    } else if (initialProgress > 0 && initialStatus === 'Planning') {
      initialStatus = 'Development';
    }

    const project = await Project.create({
      name,
      description: description || '',
      category: category || 'Data Analytics',
      technologies: Array.isArray(technologies) ? technologies : [],
      skills: Array.isArray(skills) ? skills : [],
      businessImpact: businessImpact || '',
      responsibilities: responsibilities || '',
      keyFeatures: keyFeatures || '',
      challenges: challenges || '',
      startDate: startDate || new Date(),
      expectedEndDate: expectedEndDate || new Date(),
      intern: intern || null,
      supervisor: supervisor || null,
      status: initialStatus,
      priority: priority || 'Medium',
      progress: initialProgress,
      department: department || 'Data Analytics',
      notes: notes || '',
      screenshots: Array.isArray(screenshots) ? screenshots : [],
      documents: Array.isArray(documents) ? documents : [],
      approvalStatus: 'Pending'
    });

    const populatedProject = await Project.findById(project._id)
      .populate('intern', 'name email avatar university')
      .populate('supervisor', 'name email avatar role');

    await Activity.create({
      userName: req.user.name,
      action: 'created new project',
      target: project.name,
      type: 'project_create'
    });

    res.status(201).json({
      success: true,
      data: populatedProject
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    const { 
      name, 
      description, 
      category, 
      technologies,
      skills,
      businessImpact,
      responsibilities,
      keyFeatures,
      challenges,
      startDate,
      expectedEndDate,
      intern, 
      status, 
      progress, 
      priority, 
      department, 
      supervisor, 
      notes,
      screenshots,
      documents,
      approvalStatus, 
      supervisorComments 
    } = req.body;

    if (intern && intern !== String(project.intern)) {
      const internUser = await User.findById(intern);
      if (!internUser || internUser.role !== 'intern') {
        res.status(400);
        throw new Error('Assigned user must be a registered intern');
      }
    }

    if (supervisor && supervisor !== String(project.supervisor)) {
      const supervisorUser = await User.findById(supervisor);
      if (!supervisorUser || supervisorUser.role !== 'supervisor') {
        res.status(400);
        throw new Error('Assigned user must be a registered supervisor');
      }
    }

    let finalStatus = status || project.status;
    let finalProgress = progress !== undefined ? Number(progress) : project.progress;

    if (status && progress === undefined) {
      if (status === 'Completed') finalProgress = 100;
      else if (status === 'Planning') finalProgress = 0;
    } else if (progress !== undefined && !status) {
      if (finalProgress === 100) finalStatus = 'Completed';
      else if (finalProgress > 0 && project.status === 'Planning') finalStatus = 'Development';
    }

    project.name = name || project.name;
    project.description = description !== undefined ? description : project.description;
    project.category = category || project.category;
    project.technologies = technologies !== undefined ? technologies : project.technologies;
    project.skills = skills !== undefined ? skills : project.skills;
    project.businessImpact = businessImpact !== undefined ? businessImpact : project.businessImpact;
    project.responsibilities = responsibilities !== undefined ? responsibilities : project.responsibilities;
    project.keyFeatures = keyFeatures !== undefined ? keyFeatures : project.keyFeatures;
    project.challenges = challenges !== undefined ? challenges : project.challenges;
    project.startDate = startDate || project.startDate;
    project.expectedEndDate = expectedEndDate || project.expectedEndDate;
    project.intern = intern !== undefined ? intern : project.intern;
    project.supervisor = supervisor !== undefined ? supervisor : project.supervisor;
    project.status = finalStatus;
    project.progress = finalProgress;
    project.priority = priority || project.priority;
    project.department = department || project.department;
    project.notes = notes !== undefined ? notes : project.notes;
    
    if (Array.isArray(screenshots)) project.screenshots = screenshots;
    if (Array.isArray(documents)) project.documents = documents;
    
    // Allow supervisor fields to update
    if (approvalStatus !== undefined) project.approvalStatus = approvalStatus;
    if (supervisorComments !== undefined) project.supervisorComments = supervisorComments;
    if (approvalStatus !== undefined || supervisorComments !== undefined) {
      project.reviewDate = new Date();
    }

    await project.save();
    
    const populatedProject = await Project.findById(project._id)
      .populate('intern', 'name email avatar university')
      .populate('supervisor', 'name email avatar role');

    await Activity.create({
      userName: req.user.name,
      action: finalStatus === 'Completed' ? 'completed project' : 'updated specifications for',
      target: project.name,
      type: finalStatus === 'Completed' ? 'task_complete' : 'other'
    });

    res.json({
      success: true,
      data: populatedProject
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    await project.deleteOne();

    await Activity.create({
      userName: req.user.name,
      action: 'deleted project record',
      target: project.name,
      type: 'other'
    });

    res.json({
      success: true,
      message: `Project '${project.name}' successfully deleted`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Review a project
// @route   POST /api/projects/:id/review
// @access  Private/Supervisor/Coordinator
export const reviewProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (req.user.role !== 'supervisor' && req.user.role !== 'coordinator') {
      res.status(403);
      throw new Error('Forbidden: Only supervisors and coordinators can review projects');
    }

    const { approvalStatus, supervisorComments } = req.body;

    if (!['Pending', 'Approved', 'Revisions Required'].includes(approvalStatus)) {
      res.status(400);
      throw new Error('Invalid approval status option');
    }

    project.approvalStatus = approvalStatus;
    project.supervisorComments = supervisorComments || '';
    project.reviewDate = new Date();

    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate('intern', 'name email avatar university')
      .populate('supervisor', 'name email avatar role');

    await Activity.create({
      userName: req.user.name,
      action: `marked project '${project.name}' as`,
      target: approvalStatus.toLowerCase(),
      type: 'other'
    });

    res.json({
      success: true,
      data: populatedProject
    });
  } catch (error) {
    next(error);
  }
};
