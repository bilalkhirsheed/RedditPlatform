import { Router } from "express";
import { getTags } from "../controllers/tagController.js";

const router = Router();

/**
 * @swagger
 * /api/tags:
 *   get:
 *     summary: Get all unique tags from entities
 *     tags: [Tags]
 *     description: Returns all unique tags used across all active entities. Useful for tag filtering, tag clouds, or autocomplete.
 *     responses:
 *       200:
 *         description: Successful response
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 tags:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["budget", "luxury", "family-friendly", "solo-travel", "beach", "mountain", "city", "adventure"]
 *                   description: Alphabetically sorted array of all unique tags
 *       500:
 *         description: Server error
 */
router.get("/", getTags);

export default router;


