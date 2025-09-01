const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.json([
    { id: 1, user: "Amit", comment: "Great service!", rating: 5 },
    { id: 2, user: "Sneha", comment: "Very professional staff.", rating: 4 },
    { id: 3, user: "Raj", comment: "Affordable and friendly.", rating: 5 },
  ]);
});

module.exports = router;
