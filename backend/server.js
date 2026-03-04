const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { generalLimiter } = require('./middleware/rateLimiter');
const urlRoutes = require('./routes/urlRoutes');
const Url = require('./models/Url');

dotenv.config();

const app = express();
connectDB();

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(generalLimiter);

// Attach the real host to every request so routes can build correct short URLs
app.use((req, res, next) => {
  // In production, trust the X-Forwarded-Proto header from reverse proxies (Render, Railway, etc.)
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  req.baseUrl_dynamic = `${protocol}://${host}`;
  next();
});

// API routes
app.use('/api/urls', urlRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', baseUrl: req.baseUrl_dynamic });
});

// /:shortCode — redirect to original URL
app.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    if (shortCode === 'favicon.ico') return res.status(404).end();

    const urlDoc = await Url.findOne({ shortCode });

    if (!urlDoc) {
      return res.status(404).send(`
        <html><body style="font-family:sans-serif;text-align:center;padding:80px;background:#020b18;color:#e8f4ff;">
          <h2>Link not found</h2>
          <a href="${req.baseUrl_dynamic}" style="color:#38bdf8">Back to NanoUrl</a>
        </body></html>
      `);
    }

    // Increment click count
    await Url.findByIdAndUpdate(urlDoc._id, {
      $inc: { clicks: 1 },
      $set: { lastAccessedAt: new Date() },
    });

    // Guarantee https:// prefix
    let destination = urlDoc.originalUrl.trim();
    if (!/^https?:\/\//i.test(destination)) {
      destination = 'https://' + destination;
    }

    console.log(`Redirecting /${shortCode} → ${destination}`);
    return res.redirect(302, destination);

  } catch (err) {
    console.error('Redirect error:', err);
    return res.status(500).send('Server error');
  }
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 NanoUrl running at http://localhost:${PORT}\n`);
});