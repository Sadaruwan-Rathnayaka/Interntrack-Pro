import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is missing from environment variables (.env)');
    }
    
    console.log(`Connecting to MongoDB Atlas...`);
    
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000 // Allow up to 8 seconds for cloud connection
    });

    console.log("Connected to MongoDB Atlas");
    console.log(`Host context: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Failed: ${error.message}`);
    process.exit(1);
  }
};

export const closeDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('Database connections closed cleanly.');
  } catch (error) {
    console.error('Error closing database connections:', error);
  }
};
