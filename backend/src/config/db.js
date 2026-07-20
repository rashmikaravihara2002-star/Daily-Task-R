import mongoose from 'mongoose';

let isConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskmanager';
  try {
    console.log(`Connecting to MongoDB at: ${uri}`);
    // Set a short connection timeout (3 seconds) to fail quickly and fallback if Mongo is down
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });
    isConnected = true;
    console.log('MongoDB Connected Successfully!');
  } catch (error) {
    console.warn('\n================================================================');
    console.warn('WARNING: MongoDB Connection Failed.');
    console.warn('The application will fall back to local JSON file storage (tasks.json).');
    console.warn(`Error details: ${error.message}`);
    console.warn('================================================================\n');
    isConnected = false;
  }
};

export const getDbStatus = () => {
  return isConnected && mongoose.connection.readyState === 1;
};
