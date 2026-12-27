import './config/loadEnv.js';
import { connectDB } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectDB();
  const hasCloudinary = configureCloudinary();
  if (!hasCloudinary) {
    console.log('Cloudinary credentials not set — image upload endpoint will return 503 until configured.');
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`BLUECORN API server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
