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

  const PORT = process.env.PORT || 5005;

  // Listen on IPv4 explicitly
  const server4 = app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🚀 InternTrack Pro Server running on PORT: ${PORT} (IPv4)`);
    console.log(`🔥 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Listening on http://localhost:${PORT}`);
    console.log(`====================================================`);
  });

  server4.on('error', (err) => {
    console.error(`IPv4 Listener Error:`, err.message);
  });

  // Listen on IPv6 explicitly
  try {
    const server6 = app.listen(PORT, '::', () => {
      console.log(`🚀 InternTrack Pro Server running on PORT: ${PORT} (IPv6)`);
      console.log(`🔗 Listening on http://localhost:${PORT}`);
    });
    server6.on('error', (err) => {
      if (err.code !== 'EADDRINUSE') {
        console.error(`IPv6 Listener Error:`, err.message);
      }
    });
  } catch (err) {
    // Gracefully fallback
  }
};

startServer();