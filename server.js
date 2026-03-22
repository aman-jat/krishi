require('dotenv').config();
const express = require('express');
const mandiRoutes = require('./src/routes/mandi');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Krishi API is running', endpoints: { mandi: '/api/mandi?city=indore&date=22-03-2026' } });
});

app.use('/api/mandi', mandiRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
