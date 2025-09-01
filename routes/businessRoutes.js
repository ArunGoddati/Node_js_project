const express = require("express");
const router = express.Router();


router.get("/", (req, res) => {
  res.json({
    id: 1,
    name: "Clove Dental",
    category: "Dental Clinic",
    location: "Hyderabad, India",
    rating: 4.5,
    reviews: 128,
    seoScore: 82,
    traffic: 1540,
  });
});

module.exports = router;
