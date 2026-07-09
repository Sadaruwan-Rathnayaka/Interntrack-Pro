// Trigger restart to load Atlas MONGO_URI - Retry 2
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './utils/seeder.js';
import User from './models/User.js';

const startServer = async () => {
  // Establish Database Connection
  await connectDB();

  // Check if database needs seeding (e.g. empty or memory db)
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Database is empty. Initializing auto-seeding process...');
      await seedDatabase();
    } else {
      console.log(`Database already has data (${userCount} users found). Skipping auto-seed.`);
    }
  } catch (error) {
    console.error('Error checking database status for seeding:', error);
  }

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 InternTrack Pro Server running on PORT: ${PORT}`);
    console.log(`🔥 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`====================================================`);
  });
};

startServer();