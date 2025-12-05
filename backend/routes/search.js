import { Router } from "express";
import { search, autocomplete } from "../controllers/searchController.js";

const router = Router();

/**
 * @swagger
 * /api/search:
 *   get:
 *     summary: Search entities
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query string
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *         description: Comma-separated tags to filter by
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: per_page
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Results per page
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
 *                 found:
 *                   type: number
 *                   example: 10
 *                 page:
 *                   type: number
 *                   example: 1
 *                 search_time_ms:
 *                   type: number
 *                   example: 5
 *       500:
 *         description: Server error
 */
router.get("/", search);

/**
 * @swagger
 * /api/search/autocomplete:
 *   get:
 *     summary: Get autocomplete suggestions
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Maximum number of suggestions
 *     responses:
 *       200:
 *         description: Successful response
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 suggestions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       slug:
 *                         type: string
 *                       category:
 *                         type: string
 *       500:
 *         description: Server error
 */
router.get("/autocomplete", autocomplete);

export default router;


