// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import uploadRouter from "./routes/upload.js";
import notificationRoutes from "./routes/notification.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// ✅ Health Check
app.get("/", (req, res) => {
  res.send("✅ Foodo Unified Server is running!");
});

// ✅ Routes
app.use("/api", uploadRouter);            // POST /api/upload
app.use("/api", notificationRoutes);      // POST /api/sendOrderNotification

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Foodo Server running on port ${PORT}`);
});
