import express from "express";
import { fetchAndStoreMentions } from "../controllers/mentionController.js";

const router = express.Router();

router.get("/fetch", fetchAndStoreMentions);

export default router;
