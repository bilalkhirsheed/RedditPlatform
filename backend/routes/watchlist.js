import { Router } from "express";
import { postWatchlist } from "../controllers/watchlistController.js";

const router = Router();

router.post("/", postWatchlist);

export default router;


