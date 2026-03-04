const express = require('express');
const router = express.Router();
const Url = require('../models/Url');
const { createLimiter } = require('../middleware/rateLimiter');
const { generateShortCode } = require('../utils/helpers');

function normalizeUrl(url) {
  const u = url.trim();
  if (!/^https?:\/\//i.test(u)) return 'https://' + u;
  return u;
}

// POST /api/urls — Create short URL
router.post('/', createLimiter, async (req, res) => {
  try {
    let { originalUrl } = req.body;
    if (!originalUrl || !originalUrl.trim()) {
      return res.status(400).json({ success: false, message: 'URL is required.' });
    }

    originalUrl = normalizeUrl(originalUrl);
    const shortCode = generateShortCode();

    // Use the dynamic base URL detected from the incoming request
    // On localhost → http://localhost:5000
    // On Render/Railway/VPS → https://yourdomain.com  (automatically)
    const shortUrl = `${req.baseUrl_dynamic}/${shortCode}`;

    const urlDoc = new Url({ originalUrl, shortCode, clicks: 0 });
    await urlDoc.save();

    return res.status(201).json({
      success: true,
      data: {
        _id: urlDoc._id,
        originalUrl: urlDoc.originalUrl,
        shortCode: urlDoc.shortCode,
        shortUrl,
        clicks: 0,
        createdAt: urlDoc.createdAt,
      },
    });
  } catch (err) {
    console.error('Create error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/urls/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUrls, result] = await Promise.all([
      Url.countDocuments(),
      Url.aggregate([{ $group: { _id: null, total: { $sum: '$clicks' } } }]),
    ]);
    return res.json({ success: true, data: { totalUrls, totalClicks: result[0]?.total || 0 } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/urls/clicks — lightweight real-time poll
router.get('/clicks', async (req, res) => {
  try {
    const urls = await Url.find({}).select('_id clicks').lean();
    return res.json({ success: true, data: urls });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/urls — list all
router.get('/', async (req, res) => {
  try {
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';

    const query = search
      ? { $or: [
          { originalUrl: { $regex: search, $options: 'i' } },
          { shortCode:   { $regex: search, $options: 'i' } },
        ]}
      : {};

    const [urls, total] = await Promise.all([
      Url.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Url.countDocuments(query),
    ]);

    const data = urls.map(u => ({
      ...u.toObject(),
      shortUrl: `${req.baseUrl_dynamic}/${u.shortCode}`,
    }));

    return res.json({ success: true, data, pagination: { total, page, pages: Math.ceil(total / limit), limit } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/urls/:id
router.get('/:id', async (req, res) => {
  try {
    const urlDoc = await Url.findById(req.params.id);
    if (!urlDoc) return res.status(404).json({ success: false, message: 'Not found.' });
    return res.json({
      success: true,
      data: {
        ...urlDoc.toObject(),
        shortUrl: `${req.baseUrl_dynamic}/${urlDoc.shortCode}`,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/urls/:id
router.put('/:id', async (req, res) => {
  try {
    let { originalUrl } = req.body;
    if (!originalUrl) return res.status(400).json({ success: false, message: 'URL required.' });
    originalUrl = normalizeUrl(originalUrl);
    const urlDoc = await Url.findByIdAndUpdate(req.params.id, { originalUrl }, { new: true });
    if (!urlDoc) return res.status(404).json({ success: false, message: 'Not found.' });
    return res.json({
      success: true,
      data: {
        ...urlDoc.toObject(),
        shortUrl: `${req.baseUrl_dynamic}/${urlDoc.shortCode}`,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/urls/:id
router.delete('/:id', async (req, res) => {
  try {
    await Url.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;