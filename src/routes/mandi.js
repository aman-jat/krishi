const express = require('express');
const router = express.Router();
const { getMandiPrices } = require('../controllers/mandiController');

// GET /api/mandi?city=indore&date=22-03-2026
router.get('/', getMandiPrices);

module.exports = router;
