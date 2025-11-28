// server.js (CommonJS)
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const uploadRouter = require('./routes/upload');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(bodyParser.json({ limit: '20mb' }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || '*' }));

app.get('/', (req, res) => res.json({ status: 'ok', version: '1.0' }));

app.use('/api/upload', uploadRouter);

app.listen(port, () => console.log(`Backend listening on http://localhost:${port}`));
