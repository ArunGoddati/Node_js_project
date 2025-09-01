const express = require("express");
const router = express.Router();


router.get("/", (req, res) => {
  res.json({
    daily: [120, 135, 150, 160, 140, 180, 200],
    weekly: 985,
    monthly: 4120,
  });
});

module.exports = router;
