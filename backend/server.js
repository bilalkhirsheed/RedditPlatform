
import express from "express";
import connectDB from './Database/db.js';
import dotenv from 'dotenv';
dotenv.config();
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';
import mentionRoutes from "./routes/mentionRoutes.js";
import entityRoutes from "./routes/entityRoutes.js";
import rankingsRouter from "./routes/rankings.js";
import publicEntitiesRouter from "./routes/entities.js";
import searchRouter from "./routes/search.js";
import tagsRouter from "./routes/tags.js";
import trendingRouter from "./routes/trending.js";
import listsRouter from "./routes/lists.js";
import trackRouter from "./routes/track.js";
import consentRouter from "./routes/consent.js";
import watchlistRouter from "./routes/watchlist.js";
import digestRouter from "./routes/digest.js";
import unsubscribeRouter from "./routes/unsubscribe.js";
import authRouter from "./routes/auth.js";
import newsletterRouter from "./routes/newsletter.js";
import './scheduler.js'; // Initialize Scheduler
import cors from "cors";

const app = express();

// CORS configuration - must be before other middleware
const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:8080",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  exposedHeaders: ["Authorization"],
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// Apply CORS middleware - this automatically handles preflight OPTIONS requests
app.use(cors(corsOptions));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Reddit Travel Platform API'
}));

// Connect to MongoDB
connectDB();

// Routes
app.use("/api/mentions", mentionRoutes);
app.use("/api/process-entities", entityRoutes);
app.use("/api/rankings", rankingsRouter);
app.use("/api/entities", publicEntitiesRouter);
app.use("/api/search", searchRouter);
app.use("/api/tags", tagsRouter);
app.use("/api/trending", trendingRouter);
app.use("/api/lists", listsRouter);
app.use("/api/track", trackRouter);
app.use("/api/consent", consentRouter);
app.use("/api/watchlist", watchlistRouter);
app.use("/api/digest", digestRouter);
app.use("/api/unsubscribe", unsubscribeRouter);
app.use("/api/auth", authRouter);
app.use("/api/newsletter", newsletterRouter);
// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`📚 Swagger API Documentation: http://localhost:${PORT}/api-docs`);
});
