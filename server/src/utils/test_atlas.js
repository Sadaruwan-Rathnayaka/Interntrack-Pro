import mongoose from 'mongoose';

const testConn = async () => {
  const uri = "mongodb+srv://antigravity:6516084123CHA@cluster0.im1vmp1.mongodb.net/interntrack?retryWrites=true&w=majority&appName=Cluster0";
  console.log("Testing connection... URI:", uri);
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("Atlas connection check SUCCESS!", conn.connection.host);
    await mongoose.connection.close();
  } catch (err) {
    console.error("Atlas connection check FAILED:", err);
  }
};
testConn();
