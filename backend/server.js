import "dotenv/config";
import express from "express";
import pg from "pg";
import authRoutes from "./routes/auth.js";
import documentRoutes from "./routes/documents.js";
import cors from "cors";
import { apiLimiter } from "./middleware/rate-limit.js";
import helmet from "helmet";

const { Pool } = pg;

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 4000;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));

app.use(express.json());
app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);

app.get("/", (req, res) => {
  res.send("Hello from the AI PDF Toolkit backend!");
});

app.get("/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS time");
    res.json({ server: "ok", database: "ok", time: result.rows[0].time });
  } catch (err) {
    console.error("Health check failed:", err.message);
    res.status(500).json({ server: "ok", database: "error" });
  }
});

app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});