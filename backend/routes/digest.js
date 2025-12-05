import { Router } from "express";
import { getDigest } from "../controllers/digestController.js";

const router = Router();

router.get("/", getDigest);

export default router;


