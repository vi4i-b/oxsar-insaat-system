const express = require('express');
const router = express.Router();
const publicController = require('../controllers/public.controller');

// Müştəri Magic-Link Portali marşrutları (Public)
router.get('/p/:magicToken', publicController.getProjectByMagicToken);
router.post('/p/:magicToken/approve', publicController.approveProposal);
router.post('/p/:magicToken/confirm-handover', publicController.confirmHandover);

module.exports = router;
