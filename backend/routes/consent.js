import { Router } from "express";
import { postConsent } from "../controllers/consentController.js";

const router = Router();

router.post("/", postConsent);

export default router;


