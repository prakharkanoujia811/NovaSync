import mongoose from 'mongoose';

const connectDB = async () => {
    const uri = process.env.MONGO_URI || process.env.MONGO_URL;
    if (!uri) {
        console.error('MongoDB: No connection string. Set MONGO_URI in .env');
        process.exit(1);
    }
    try {
        await mongoose.connect(uri);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('MongoDB Connection Error:', err.message);
        process.exit(1);
    }
};

export default connectDB;
