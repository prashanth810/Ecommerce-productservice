import express from "express";
import Authmiddleware from "../middlewares/Authmiddleware.js";
import Ratelimit from "../middlewares/Ratelimit.js";
import {
    AddFeedback, GetProductFeedback, GetMyProductFeedback,
    GetSingleFeedback, UpdateFeedback, DeleteFeedback,
    getallfeedbacks,
} from "../controllers/Feedbackcontroller.js";

const Feedbackroute = express.Router();

// 1 minute window, max requests, 5 minute cooldown
const limit = (max) => Ratelimit(60 * 1000, max, 5 * 60 * 1000);

// ---- feedback of ONE product ----

/**
 * @swagger
 * /api/auth/v2/product/{productId}/feedback:
 *   post:
 *     summary: Add Feedback
 *     description: Add the logged-in user's rating and comment on a product. A user can give only one feedback per product (edit it instead) and cannot rate their own product. The product's average rating is updated automatically.
 *     tags:
 *       - Feedback
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *         example: 665f1c2e8a1b2c3d4e5f6a7b
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *               - comment
 *             properties:
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 description: 1 to 5, one decimal allowed (4, 4.5)
 *                 example: 4.5
 *               comment:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 500
 *                 example: Very fresh and good quality
 *     responses:
 *       201:
 *         description: Feedback added
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Feedback added successfully !!!
 *                 data:
 *                   $ref: '#/components/schemas/Feedback'
 *                 summary:
 *                   type: object
 *                   description: New average rating and total reviews of the product
 *                   properties:
 *                     averageRating:
 *                       type: number
 *                       example: 4.3
 *                     totalReviews:
 *                       type: integer
 *                       example: 12
 *       400:
 *         description: Invalid product id, invalid rating, or comment not 3 to 500 characters
 *       401:
 *         description: Unauthorized - token missing, invalid, or user id not valid
 *       403:
 *         description: You cannot give feedback on your own product
 *       404:
 *         description: Product not found
 *       409:
 *         description: You already gave feedback on this product, please update it
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// add my feedback on the product            (login needed)
Feedbackroute.post("/product/:productId/feedback", limit(10), Authmiddleware, AddFeedback);

/**
 * @swagger
 * /api/auth/v2/product/{productId}/feedback/me:
 *   get:
 *     summary: Get My Feedback on a Product
 *     description: Get the logged-in user's own feedback on a product. data is null when the user has not given one.
 *     tags:
 *       - Feedback
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *         example: 665f1c2e8a1b2c3d4e5f6a7b
 *     responses:
 *       200:
 *         description: My feedback (or null)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   nullable: true
 *                   allOf:
 *                     - $ref: '#/components/schemas/Feedback'
 *       400:
 *         description: Invalid product id
 *       401:
 *         description: Unauthorized
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// my own feedback on the product            (login needed)  keep above the list route
Feedbackroute.get("/product/:productId/feedback/me", limit(30), Authmiddleware, GetMyProductFeedback);

/**
 * @swagger
 * /api/auth/v2/product/{productId}/feedback:
 *   get:
 *     summary: Get Product Feedback
 *     description: All feedback of one product with pagination, sorting, a star filter and a rating summary (average, total and 1-5 star counts). Public - no token needed.
 *     tags:
 *       - Feedback
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *         example: 665f1c2e8a1b2c3d4e5f6a7b
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *           maximum: 50
 *         description: Feedbacks per page (maximum 50)
 *       - in: query
 *         name: sort
 *         required: false
 *         schema:
 *           type: string
 *           enum: [latest, oldest, highest, lowest]
 *           default: latest
 *         description: Sort order
 *       - in: query
 *         name: rating
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *         description: Whole star filter - 4 returns ratings from 3.5 to 4.4
 *     responses:
 *       200:
 *         description: Feedback fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Feedback fetched successfully !!!
 *                 summary:
 *                   $ref: '#/components/schemas/FeedbackSummary'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     total:
 *                       type: integer
 *                       example: 12
 *                     totalPages:
 *                       type: integer
 *                       example: 2
 *                     hasNext:
 *                       type: boolean
 *                       example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Feedback'
 *       400:
 *         description: Invalid product id, or rating filter is not a whole number from 1 to 5
 *       404:
 *         description: Product not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// all feedback of the product + rating summary  (public)  ?page=1&limit=10&sort=latest|oldest|highest|lowest&rating=1-5
Feedbackroute.get("/product/:productId/feedback", limit(40), GetProductFeedback);

/**
 * @swagger
 * /api/auth/v2/feedback/all:
 *   get:
 *     summary: Get Latest Feedbacks
 *     description: The 10 latest feedbacks across all products (for example for a home page). Public - no token needed.
 *     tags:
 *       - Feedback
 *     responses:
 *       200:
 *         description: Feedbacks fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Feedback fetched successfully !!!
 *                 count:
 *                   type: integer
 *                   example: 10
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Feedback'
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// all feedbacks (latest 10)  keep above "/feedback/:id" or "all" is read as an id
Feedbackroute.get("/feedback/all", limit(50), getallfeedbacks);

// ---- one feedback ----

/**
 * @swagger
 * /api/auth/v2/feedback/{id}:
 *   get:
 *     summary: Get Single Feedback
 *     description: Get one feedback by its ID. Public - no token needed.
 *     tags:
 *       - Feedback
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Feedback ID
 *         example: 665f1c2e8a1b2c3d4e5f2222
 *     responses:
 *       200:
 *         description: Feedback found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Feedback found successfully !!!
 *                 data:
 *                   $ref: '#/components/schemas/Feedback'
 *       400:
 *         description: Invalid feedback id
 *       404:
 *         description: Feedback not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
Feedbackroute.get("/feedback/:id", limit(40), GetSingleFeedback);

/**
 * @swagger
 * /api/auth/v2/feedback/{id}:
 *   put:
 *     summary: Update My Feedback
 *     description: Edit your own feedback. Send the rating, the comment, or both. The product's average rating is updated automatically.
 *     tags:
 *       - Feedback
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Feedback ID
 *         example: 665f1c2e8a1b2c3d4e5f2222
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 500
 *                 example: Even better the second time
 *     responses:
 *       200:
 *         description: Feedback updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Feedback updated successfully !!!
 *                 data:
 *                   $ref: '#/components/schemas/Feedback'
 *                 summary:
 *                   type: object
 *                   properties:
 *                     averageRating:
 *                       type: number
 *                       example: 4.4
 *                     totalReviews:
 *                       type: integer
 *                       example: 12
 *       400:
 *         description: Invalid feedback id, nothing to update, invalid rating, or invalid comment
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: You can edit only your own feedback
 *       404:
 *         description: Feedback not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
Feedbackroute.put("/feedback/:id", limit(10), Authmiddleware, UpdateFeedback);

/**
 * @swagger
 * /api/auth/v2/feedback/{id}:
 *   delete:
 *     summary: Delete Feedback
 *     description: Delete a feedback. The owner or an admin can do it. The product's average rating is updated automatically.
 *     tags:
 *       - Feedback
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Feedback ID
 *         example: 665f1c2e8a1b2c3d4e5f2222
 *     responses:
 *       200:
 *         description: Feedback deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Feedback deleted successfully !!!
 *                 summary:
 *                   type: object
 *                   properties:
 *                     averageRating:
 *                       type: number
 *                       example: 4.2
 *                     totalReviews:
 *                       type: integer
 *                       example: 11
 *       400:
 *         description: Invalid feedback id
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: You can delete only your own feedback
 *       404:
 *         description: Feedback not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
Feedbackroute.delete("/feedback/:id", limit(10), Authmiddleware, DeleteFeedback);

export default Feedbackroute;