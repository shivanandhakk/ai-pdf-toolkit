import "dotenv/config";
import express from "express";
import pg from "pg";
import authRoutes from "./routes/auth.js";
import documentRoutes from "./routes/documents.js";
import toolsRoutes from "./routes/tools.js";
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
// Express leaves req.body undefined when no body is sent
app.use((req, res, next) => {
  req.body ??= {};
  next();
});
app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/tools", toolsRoutes);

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

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Last stop for errors: always answer with JSON, never a stack trace
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error("Unhandled error:", err.message);
  res.status(status).json({ error: status === 500 ? "Something went wrong" : "Invalid request" });
});

app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});