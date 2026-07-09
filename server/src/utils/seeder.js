import User from '../models/User.js';
import Project from '../models/Project.js';
import DailyLog from '../models/DailyLog.js';
import Activity from '../models/Activity.js';

const sampleUsers = [
  {
    name: 'Piyal Wimalarathna',
    email: 'Piyal.Wimalarathna@dimolanka.com',
    password: 'password123',
    role: 'supervisor',
    designation: 'Senior Manager - CGU',
    department: 'Complaint Governance Unit',
    university: 'DIMO PLC',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=128&auto=format&fit=crop'
  },
  {
    name: 'Nishadini Perera',
    email: 'Nishadini.Perera@dimolanka.com',
    password: 'password123',
    role: 'supervisor',
    designation: 'Head of Customer Experience',
    department: 'CX Governance',
    university: 'DIMO PLC',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=128&auto=format&fit=crop'
  },
  {
    name: 'Chamoda Sadaruwan',
    email: 'Chamoda.Sadaruwan@dimolanka.com',
    password: 'password123',
    role: 'intern',
    designation: 'Data Analyst',
    department: 'Data Analytics',
    university: 'DIMO PLC',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=128&auto=format&fit=crop'
  },
  {
    name: 'Mohamad Fazil',
    email: 'mohamad.fazil@dimolanka.com',
    password: 'password123',
    role: 'supervisor',
    designation: 'Senior Manager - Contact Center',
    department: 'Call Center',
    university: 'DIMO PLC',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=128&auto=format&fit=crop'
  }
];

export const seedDatabase = async () => {
  try {
    console.log('Starting personalized portfolio seeding...');

    const createdUsers = await User.create(sampleUsers);
    
    const intern = createdUsers.find(u => u.role === 'intern');
    const supervisor1 = createdUsers.find(u => u.name === 'Piyal Wimalarathna');
    const supervisor2 = createdUsers.find(u => u.name === 'Nishadini Perera');

    const sampleProjects = [
      {
        name: 'Call Center Performance Dashboard',
        description: 'A comprehensive Power BI dashboard to monitor and analyze call center metrics in real-time.',
        category: 'Call Center',
        technologies: ['Power BI', 'SQL Server', 'Excel', 'DAX'],
        skills: ['Dashboard Development', 'Data Analysis', 'Data Visualization', 'Business Intelligence'],
        businessImpact: 'Improved call resolution time by 15% and provided real-time visibility into agent performance.',
        responsibilities: 'Designed the data model, wrote DAX queries, and developed the interactive dashboard UI.',
        keyFeatures: 'Real-time monitoring, agent performance scorecards, and predictive wait-time analysis.',
        challenges: 'Integrating disparate data sources from legacy telephony systems into a unified SQL database.',
        startDate: new Date(new Date().setMonth(new Date().getMonth() - 2)),
        expectedEndDate: new Date(),
        intern: intern._id,
        supervisor: supervisor1._id,
        status: 'Completed',
        progress: 100,
        priority: 'High',
        department: 'Data Analytics',
        approvalStatus: 'Approved',
        supervisorComments: 'Excellent work on the DAX optimization.',
        reviewDate: new Date()
      },
      {
        name: 'Complaint Resolution Workflow',
        description: 'Automated workflow for tracking and resolving customer complaints using Power Automate.',
        category: 'Complaint Governance Unit',
        technologies: ['Power Automate', 'SharePoint', 'Microsoft Forms', 'Outlook Integration'],
        skills: ['Workflow Automation', 'Process Improvement', 'System Integration'],
        businessImpact: 'Reduced manual ticket routing time by 40% and eliminated lost complaints.',
        responsibilities: 'Mapped the business process and built the automated routing logic in Power Automate.',
        keyFeatures: 'Automated email notifications, SLA tracking, and escalation triggers.',
        challenges: 'Handling complex conditional routing rules based on complaint severity.',
        startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)),
        expectedEndDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        intern: intern._id,
        supervisor: supervisor2._id,
        status: 'Development',
        progress: 60,
        priority: 'High',
        department: 'Complaint Governance',
        approvalStatus: 'Pending'
      },
      {
        name: 'Customer Experience (CX) Health Tracker',
        description: 'An internal web application to track CX scores across different branches.',
        category: 'CX Governance',
        technologies: ['React', 'Node.js', 'Express.js', 'MongoDB'],
        skills: ['Full Stack Development', 'API Design', 'Database Design'],
        businessImpact: 'Centralized CX tracking allowing regional managers to instantly compare branch performance.',
        responsibilities: 'Developed the backend REST API and the frontend analytics views.',
        keyFeatures: 'Interactive maps, branch comparison charts, and automated monthly report generation.',
        challenges: 'Ensuring fast load times for large datasets on the frontend.',
        startDate: new Date(new Date().setDate(new Date().getDate() - 15)),
        expectedEndDate: new Date(new Date().setMonth(new Date().getMonth() + 2)),
        intern: intern._id,
        supervisor: supervisor1._id,
        status: 'Planning',
        progress: 15,
        priority: 'Medium',
        department: 'CX Governance',
        approvalStatus: 'Pending'
      },
      {
        name: 'Call Quality Audit Automation',
        description: 'A tool to automate the extraction and scoring of call transcripts.',
        category: 'Call Quality',
        technologies: ['Power Apps', 'Power Query', 'SQL'],
        skills: ['Power Platform Development', 'Data Transformation', 'Process Automation'],
        businessImpact: 'Increased the number of calls audited per week by 300%.',
        responsibilities: 'Built the Power App interface for auditors and automated data ingestion with Power Query.',
        keyFeatures: 'Transcript scoring rubric, auditor assignment logic, and trend analysis.',
        challenges: 'Designing an intuitive UI for non-technical quality assurance staff.',
        startDate: new Date(new Date().setDate(new Date().getDate() - 5)),
        expectedEndDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        intern: intern._id,
        supervisor: supervisor2._id,
        status: 'Testing',
        progress: 85,
        priority: 'Medium',
        department: 'Quality Assurance',
        approvalStatus: 'Pending'
      }
    ];

    await Project.create(sampleProjects);
    console.log(`Successfully seeded ${createdUsers.length} users and 4 projects.`);
    console.log('Database seeding complete. Database is ready! 🌟');
  } catch (error) {
    console.error(`Database seeding failed: ${error.message}`);
  }
};
