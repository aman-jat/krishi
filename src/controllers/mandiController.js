const axios = require('axios');

const DATASET_ID = '9ef84268-d588-465a-a308-a864a43d0070';
const BASE_URL = 'https://api.data.gov.in/resource';

// Convert date from DD-MM-YYYY to YYYY-MM-DD for API filtering
function formatDateForAPI(dateStr) {
  const [day, month, year] = dateStr.split('-');
  return `${year}-${month}-${day}`;
}

async function getMandiPrices(req, res) {
  const { city, date } = req.query;

  if (!city) {
    return res.status(400).json({ success: false, message: 'city query param is required (e.g. ?city=indore)' });
  }

  if (!date) {
    return res.status(400).json({ success: false, message: 'date query param is required (e.g. ?date=22-03-2026)' });
  }

  // Validate date format DD-MM-YYYY
  const dateRegex = /^\d{2}-\d{2}-\d{4}$/;
  if (!dateRegex.test(date)) {
    return res.status(400).json({ success: false, message: 'date must be in DD-MM-YYYY format (e.g. 22-03-2026)' });
  }

  try {
    const apiDate = formatDateForAPI(date); // e.g. 2026-03-22

    const params = {
      'api-key': process.env.GOV_API_KEY,
      format: 'json',
      limit: 100,
      offset: 0,
      'filters[District]': city,
      'filters[Arrival_Date]': apiDate,
    };

    const response = await axios.get(`${BASE_URL}/${DATASET_ID}`, { params });
    const records = response.data.records || [];

    if (records.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No data found for city "${city}" on date "${date}". Make sure the city name matches exactly as in the mandi records (e.g. Indore, Neemuch).`,
      });
    }

    // Shape the response similar to the screenshot
    const prices = records.map((r) => ({
      commodity: r.Commodity,
      variety: r.Variety || null,
      market: r.Market,
      district: r.District,
      state: r.State,
      date: r.Arrival_Date,
      min_price: r.Min_x0020_Price,
      max_price: r.Max_x0020_Price,
      modal_price: r.Modal_x0020_Price,
    }));

    return res.json({
      success: true,
      city,
      date,
      total: prices.length,
      data: prices,
    });
  } catch (error) {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message;

    if (status === 403) {
      return res.status(403).json({ success: false, message: 'Invalid API key. Update GOV_API_KEY in .env' });
    }

    return res.status(500).json({ success: false, message: 'Failed to fetch data from Agmarknet', error: message });
  }
}

module.exports = { getMandiPrices };
