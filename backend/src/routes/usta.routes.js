const express = require('express');
const router = express.Router();
const ustaController = require('../controllers/usta.controller');
const { verifyToken, requireUsta } = require('../middlewares/auth');
const { uploadDailyMedia } = require('../middlewares/upload');

// POST /api/usta/login (Public)
router.post('/login', ustaController.login);

// Qorunan Usta marşrutları (Bearer JWT + role === 'USTA')
router.get('/me', verifyToken, requireUsta, ustaController.getMe);
router.get('/projects', verifyToken, requireUsta, ustaController.getActiveProjects);
router.get('/helpers', verifyToken, requireUsta, ustaController.getHelpers);
router.get('/daily-logs/today', verifyToken, requireUsta, ustaController.getTodayLogs);
router.post(
  '/daily-logs/morning',
  verifyToken,
  requireUsta,
  uploadDailyMedia,
  ustaController.morningCheckIn
);
router.post(
  '/daily-logs/:id/evening',
  verifyToken,
  requireUsta,
  uploadDailyMedia,
  ustaController.eveningCheckOut
);
router.post(
  '/projects/:id/complete-otp',
  verifyToken,
  requireUsta,
  ustaController.completeProjectWithOtp
);
router.get('/wallet', verifyToken, requireUsta, ustaController.getWallet);

module.exports = router;
