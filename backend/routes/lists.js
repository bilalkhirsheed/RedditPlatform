import { Router } from "express";
import { getLists } from "../controllers/listController.js";

const router = Router();

router.get("/", getLists);

export default router;


