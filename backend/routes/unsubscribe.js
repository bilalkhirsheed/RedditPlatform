import { Router } from "express";
import { postUnsubscribe } from "../controllers/unsubscribeController.js";

const router = Router();

router.post("/", postUnsubscribe);

export default router;


