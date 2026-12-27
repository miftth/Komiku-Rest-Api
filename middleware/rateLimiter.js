const rateLimit = require("express-rate-limit");

// Rate limiting middleware untuk endpoint API (tidak memblokir proxy gambar)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 600,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path.startsWith("/image-proxy"),
  message: {
    error:
      "Terlalu banyak request dari IP ini, silakan coba lagi setelah beberapa menit",
  },
});

module.exports = limiter;
