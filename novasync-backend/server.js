import dotenv from 'dotenv';
dotenv.config();

import connectDB from './config/db.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

// Imported after dotenv so app.js sees the environment (CORS origins etc.).
const { default: app } = await import('./app.js');

await connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
