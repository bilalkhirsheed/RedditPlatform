import { Router } from "express";
import { getEntityBySlug, listEntities } from "../controllers/publicEntityController.js";
import { getEntityReviews } from "../controllers/reviewController.js";

const router = Router();

/**
 * @swagger
 * /api/entities/{slug}:
 *   get:
 *     summary: Get entity by slug
 *     tags: [Entities]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Entity slug (e.g., "alaska", "paris")
 *     responses:
 *       200:
 *         description: Successful response
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 name:
 *                   type: string
 *                   example: "Alaska"
 *                 slug:
 *                   type: string
 *                   example: "alaska"
 *                 category:
 *                   type: string
 *                   example: "destination"
 *                 redditScore:
 *                   type: number
 *                   example: 100.0
 *                 mentionCount:
 *                   type: number
 *                   example: 49
 *                 city:
 *                   type: string
 *                   example: "Alaska"
 *                 country:
 *                   type: string
 *                   example: "United States"
 *                 geo:
 *                   type: string
 *                   example: "Alaska, USA"
 *                 tags:
 *                   type: array
 *                   items:
 *                     type: string
 *       404:
 *         description: Entity not found
 *       500:
 *         description: Server error
 */
router.get("/:slug", getEntityBySlug);

/**
 * @swagger
 * /api/entities/{slug}/reviews:
 *   get:
 *     summary: Get entity reviews (Reddit mentions)
 *     tags: [Entities]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Entity slug
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: aspect
 *         schema:
 *           type: string
 *         description: Filter by aspect (e.g., "accommodation", "transportation")
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [recent, popular, rating]
 *           default: recent
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Successful response
 *       404:
 *         description: Entity not found
 *       500:
 *         description: Server error
 */
router.get("/:slug/reviews", getEntityReviews);

/**
 * @swagger
 * /api/entities:
 *   get:
 *     summary: List entities with filters (for Categories page)
 *     tags: [Entities]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category (destination, hotel, airline, etc.)
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         description: Filter by type
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *         description: Comma-separated tags to filter by
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in name, city, country, geo
 *       - in: query
 *         name: scoreRange
 *         schema:
 *           type: string
 *           enum: [High, Medium, Low]
 *         description: Filter by Reddit score range
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 12
 *         description: Results per page
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [redditScore, mentions, recent, name]
 *           default: redditScore
 *         description: Sort order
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
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: number
 *                     limit:
 *                       type: number
 *                     total:
 *                       type: number
 *                     totalPages:
 *                       type: number
 *       500:
 *         description: Server error
 */
router.get("/", listEntities);

export default router;


