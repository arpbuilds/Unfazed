const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(
  express.json({
    verify: (req, res, buf) => {
      if (req.originalUrl.split("?")[0] === "/api/payments/webhook") {
        req.rawBody = buf;
      }
    },
  }),
);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "unfazed-backend" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/therapists", require("./routes/therapistRoutes"));
app.use("/api/scheduling", require("./routes/schedulingRoutes"));
app.use("/api/clients", require("./routes/clientRoutes"));
app.use("/api/notes", require("./routes/noteRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api/portal", require("./routes/portalRoutes"));

app.use(errorHandler);

module.exports = app;
