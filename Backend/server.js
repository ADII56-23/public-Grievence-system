import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectDB, isMongoConnected } from "./config/db.js";
import { seedInitialData } from "./config/seedData.js";
import authRoutes from "./routes/authRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

// Load environment configuration
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend Vite client & local origins
const corsOptions = {
  origin: [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    process.env.CLIENT_URL
  ].filter(Boolean),
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// HTTP logging in development mode
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// System Health & Root Route
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    app: "CivicFlow (JanSamadhan AI) - Public Grievance Redressal REST API",
    state: "Government of Odisha",
    database: isMongoConnected() ? "MongoDB Connected" : "FileStore Active (MongoDB Offline Mode)",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      complaints: "/api/complaints",
      feedback: "/api/feedback",
      chat: "/api/chat",
      health: "/api/health"
    }
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "UP",
    timestamp: new Date().toISOString(),
    database: isMongoConnected() ? "MongoDB Online" : "FileStore Resilient Mode",
    port: PORT
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/chat", chatRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Connect DB, seed baseline data, and start server
async function startServer() {
  await connectDB();
  await seedInitialData();

  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` CivicFlow (JanSamadhan AI) REST API Server Running`);
    console.log(` URL: http://localhost:${PORT}`);
    console.log(` Database: ${isMongoConnected() ? "MongoDB Active" : "Resilient File-Store Active"}`);
    console.log(` Mode: ${process.env.NODE_ENV || "development"}`);
    console.log(`=======================================================`);
  });
}

startServer();

export default app;
