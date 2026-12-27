const mongoose = require("mongoose");

let isMongoConnected = false;

const connectDB = async () => {
  if (!process.env.MONGODB_URL) {
    console.log("MONGODB_URL not set — running with local JSON file database for testing.");
    isMongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URL);
    isMongoConnected = true;
    console.log("MongoDB connected successfully!");
    return true;
  } catch (error) {
    isMongoConnected = false;
    console.log("MongoDB connection failed, falling back to local JSON file database:", error.message);
    return false;
  }
};

connectDB.isConnected = () => isMongoConnected && mongoose.connection.readyState === 1;

module.exports = connectDB;
