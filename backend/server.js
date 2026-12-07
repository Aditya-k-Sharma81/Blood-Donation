import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import bloodStockRoutes from './routes/bloodStockRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import donationRecordRoutes from './routes/donationRecordRoutes.js';
import { checkLowStockAndNotifyDonors } from './controllers/bloodStockController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api', donationRecordRoutes);
app.use('/api', bloodStockRoutes);
app.use('/api', appointmentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', authRoutes);
app.use('/', donationRecordRoutes);
app.use('/', bloodStockRoutes);
app.use('/', authRoutes);
app.use('/', appointmentRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Blood Donation API is running.' });
});

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Start 5-Minute Automated Low Stock Background Checker
  const FIVE_MINUTES_MS = 5 * 60 * 1000;
  console.log('[Automated Low Stock Service] Initialized to run every 5 minutes.');

  // Initial check after 10 seconds of startup
  setTimeout(async () => {
    try {
      console.log('[Automated Low Stock Service] Running initial low-stock evaluation...');
      const res = await checkLowStockAndNotifyDonors();
      if (res.lowStockAlertsCount > 0) {
        console.log(`[Automated Low Stock Service] Initial check: ${res.lowStockAlertsCount} low-stock group(s) detected, ${res.notificationsSent} notification(s) sent.`);
      } else {
        console.log('[Automated Low Stock Service] Initial check: All capacity bags (350/450/500mL) >= 5 units.');
      }
    } catch (err) {
      console.error('[Automated Low Stock Service] Initial run error:', err.message);
    }
  }, 10000);

  // Periodic recurring check every 5 minutes
  setInterval(async () => {
    try {
      console.log(`[Automated Low Stock Service] Running 5-minute cycle at ${new Date().toLocaleTimeString()}...`);
      const res = await checkLowStockAndNotifyDonors();
      if (res.notificationsSent > 0) {
        console.log(`[Automated Low Stock Service] Dispatched ${res.notificationsSent} low-stock notification(s) to eligible donors (>90 days cooldown).`);
      }
    } catch (err) {
      console.error('[Automated Low Stock Service Error]:', err.message);
    }
  }, FIVE_MINUTES_MS);
});
