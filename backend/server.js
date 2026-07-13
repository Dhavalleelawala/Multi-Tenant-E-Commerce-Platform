import express from "express";
import helmet from "helmet";
import router from "./routers/index.js";
import { ensureDb } from "./configs/database.js";
import envConfig from "./configs/envConfig.js";
import cors from "cors";
import cookieParser from "cookie-parser";

const PORT = envConfig.PORT || 8080;
const app = express();

/** Support one or more frontend origins: CLIENT_URL=https://a.vercel.app,https://b.vercel.app */
function resolveCorsOrigin() {
  const raw = envConfig.CLIENT_URL || "http://localhost:5173";
  const list = String(raw)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (list.length <= 1) {
    return list[0] || "http://localhost:5173";
  }

  return (origin, callback) => {
    if (!origin || list.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error(`CORS blocked for origin: ${origin}`));
  };
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: resolveCorsOrigin(),
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200,
    maxAge: 86400,
  })
);
app.use(cookieParser());

// Wait for MongoDB on every API request (required on Vercel cold starts).
app.use("/api", ensureDb, router);

app.get("/health", async (_req, res) => {
  let dbState = "unknown";
  try {
    const { default: mongoose } = await import("mongoose");
    const states = ["disconnected", "connected", "connecting", "disconnecting"];
    dbState = states[mongoose.connection.readyState] || String(mongoose.connection.readyState);
  } catch {
    dbState = "error";
  }

  res.status(200).json({
    status: "ok",
    service: "MultiCommerce API",
    db: dbState,
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (_req, res) => {
  res.status(200).json({
    service: "MultiCommerce API",
    health: "/health",
    api: "/api",
  });
});

// Local / traditional host: listen. On Vercel, export the app as a serverless function.
if (!process.env.VERCEL) {
  app.listen(PORT, (err) => {
    if (err) {
      console.log(err);
      return;
    }
    console.log(`Server is running on port ${PORT}`);
  });
}

export default app;
