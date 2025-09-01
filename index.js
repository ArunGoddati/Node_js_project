
const express = require("express");
const dotenv = require("dotenv");

dotenv.config();
const app = express();
app.use(express.json());

const businessRoutes = require("./routes/businessRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const seoRoutes = require("./routes/seoRoutes");
const trafficRoutes = require("./routes/trafficRoutes");

app.use("/api/business", businessRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/seo", seoRoutes);
app.use("/api/traffic", trafficRoutes);


app.get("/", (req, res) => {
  res.send("🚀 API is running successfully!");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ API running on :${PORT}`));
