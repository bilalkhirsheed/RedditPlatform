import { Router } from "express";
import { getRankings } from "../controllers/rankingController.js";

const router = Router();

/**
 * @swagger
 * /api/rankings:
 *   get:
 *     summary: Get entity rankings
 *     tags: [Rankings]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [destination, hotel, airline, cruise, activity, restaurant]
 *         description: Filter by entity category
 *       - in: query
 *         name: destination
 *         schema:
 *           type: string
 *         description: Filter by city/destination name
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *         description: Comma-separated tags to filter by
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [score, mentions, recent]
 *           default: score
 *         description: Sort order (score, mentions, or recent)
 *     responses:
 *       200:
 *         description: Successful response
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                         example: "Alaska"
 *                       slug:
 *                         type: string
 *                         example: "alaska"
 *                       category:
 *                         type: string
 *                         example: "destination"
 *                       redditScore:
 *                         type: number
 *                         example: 100.0
 *                       mentionCount:
 *                         type: number
 *                         example: 49
 *                       uniqueUsers:
 *                         type: number
 *                         example: 36
 *                       city:
 *                         type: string
 *                         example: "Alaska"
 *                       country:
 *                         type: string
 *                         example: "United States"
 *                       geo:
 *                         type: string
 *                         example: "Alaska, USA"
 *                       tags:
 *                         type: array
 *                         items:
 *                           type: string
 *       500:
 *         description: Server error
 */
router.get("/", getRankings);

export default router;


