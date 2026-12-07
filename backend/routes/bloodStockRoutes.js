import express from 'express';
import {
  getHospitalStock,
  updateBloodStock,
  resetBloodStock,
  getNearbyDonors,
  sendEmergencyRequest,
  issueBloodToPatient,
  getBloodIssueHistory,
  getDonorEmergencyRequests,
  respondToEmergencyRequest,
  getHospitalEmergencyRequests,
  collectEmergencyBlood,
  getEmergencyDonationReceipt,
  checkLowStockAutoHandler,
} from '../controllers/bloodStockController.js';
import { getAdminBloodStock } from '../controllers/adminBloodStockController.js';

const router = express.Router();

// Admin Blood Stock Oversight Routes (Dedicated Read-Only Controller)
router.get('/admin/stock', getAdminBloodStock);
router.get('/admin/blood-stock', getAdminBloodStock);

// Blood Inventory Routes
router.get('/hospital/stock', getHospitalStock);
router.get('/stock', getHospitalStock);
router.post('/hospital/stock/update', updateBloodStock);
router.patch('/hospital/stock/update', updateBloodStock);
router.post('/stock/update', updateBloodStock);
router.patch('/stock/update', updateBloodStock);
router.post('/hospital/stock/reset', resetBloodStock);

// Dispense / Issue Blood to Patient (Reduces hospital stock)
router.post('/hospital/blood-issue', issueBloodToPatient);
router.post('/hospital/issue-blood', issueBloodToPatient);
router.get('/hospital/blood-issues', getBloodIssueHistory);
router.get('/hospital/issue-history', getBloodIssueHistory);

// Emergency Donors by Radius (5km, 10km, 15km)
router.get('/hospital/nearby-donors', getNearbyDonors);
router.get('/hospital/donors-by-radius', getNearbyDonors);

// Dispatch Emergency Blood Request to Donors
router.post('/hospital/send-emergency-request', sendEmergencyRequest);
router.post('/hospital/emergency-request', sendEmergencyRequest);

// Donor Emergency Requests & Response
router.get('/donor/emergency-requests', getDonorEmergencyRequests);
router.post('/donor/emergency-requests/:id/respond', respondToEmergencyRequest);

// Hospital Emergency Requests & Blood Collection
router.get('/hospital/emergency-requests', getHospitalEmergencyRequests);
router.post('/hospital/emergency-requests/:id/collect', collectEmergencyBlood);
router.get('/emergency-donations/receipt/:receiptNumber', getEmergencyDonationReceipt);


// Automated 5-Minute Low Stock Check & Donor Notification Routes
router.get('/hospital/check-low-stock-auto', checkLowStockAutoHandler);
router.post('/hospital/check-low-stock-auto', checkLowStockAutoHandler);
router.get('/stock/check-low-stock-auto', checkLowStockAutoHandler);
router.post('/stock/check-low-stock-auto', checkLowStockAutoHandler);

export default router;

