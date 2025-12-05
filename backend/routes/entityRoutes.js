// routes/entityRoutes.js
import express from "express";
import { processEntitiesForMention } from "../controllers/entityController.js";

const router = express.Router();
router.post("/process-entities", processEntitiesForMention);

export default router;
