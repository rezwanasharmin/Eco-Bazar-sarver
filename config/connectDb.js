const mongoose = require('mongoose');
const { Schema } = mongoose;

const connectDb = async () => {
    try {
        if (!process.env.MONGO_URI) {
            console.log("MONGO_URI is not set in .env file");
            return;
        }
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected");
    } catch (error) {
        console.log("MongoDB connection error:", error.message);
    }
};


module.exports = connectDb;
