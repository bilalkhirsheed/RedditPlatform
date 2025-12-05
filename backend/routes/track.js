import { Router } from "express";
import { trackAffiliate } from "../controllers/trackController.js";

const router = Router();

/**
 * @swagger
 * /api/track/{affiliate_id}:
 *   get:
 *     summary: Track affiliate link clicks
 *     tags: [Tracking]
 *     description: Tracks clicks on affiliate links (Google Places or Booking.com). Automatically resolves affiliate_id to entity using externalIds.googlePlaces or externalIds.bookingCom.
 *     parameters:
 *       - in: path
 *         name: affiliate_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Google Places ID or Booking.com ID from entity.externalIds
 *         example: "ChIJN1t_tDeuEmsRUsoyG83frY4"
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: User ID (optional)
 *       - in: query
 *         name: source
 *         schema:
 *           type: string
 *         description: Source of the click (e.g., "entity-page", "search-results", "recommendations")
 *     responses:
 *       200:
 *         description: Tracking event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok:
 *                   type: boolean
 *                   example: true
 *                 tracked:
 *                   type: boolean
 *                   example: true
 *                 service:
 *                   type: string
 *                   enum: [googlePlaces, bookingCom]
 *                   example: "googlePlaces"
 *                   description: Which service the affiliate ID belongs to
 *                 entity:
 *                   type: object
 *                   nullable: true
 *                   properties:
 *                     slug:
 *                       type: string
 *                       example: "paris"
 *                     name:
 *                       type: string
 *                       example: "Paris"
 *                   description: Entity information if found in database
 *                 message:
 *                   type: string
 *                   example: "Tracked click for googlePlaces affiliate ID, linked to entity: Paris"
 *       500:
 *         description: Server error
 */
router.get("/:affiliate_id", trackAffiliate);

export default router;


