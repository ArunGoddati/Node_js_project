const express = require("express");
const router = express.Router();


router.get("/", (req, res) => {
  res.json({
    keywords: ["dentist in Hyderabad", "best dental clinic", "root canal treatment"],
    rank: 12,
    impressions: 2345,
    clicks: 320,
    seoScore: 82,
  });
});

module.exports = router;

