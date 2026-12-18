import express from "express";
import Authmiddleware from "../middlewares/Authmiddleware.js";
import { upload } from "../config/Cloudinary.js";
import { createcategory, Deletecategory, Getallcategories, Singlecategory, Updatecategory } from "../controllers/Categorycontrol.js";
import Ratelimit from "../middlewares/Ratelimit.js";

const Categoryroute = express.Router();

/**
 * @swagger
 * /api/auth/v2/createcategory:
 *   post:
 *     summary: Create Category
 *     description: Create a new product category with an image. Admin only.
 *     tags:
 *       - Category
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - createbyId
 *               - image
 *             properties:
 *               name:
 *                 type: string
 *                 example: Vegetables
 *               createbyId:
 *                 type: string
 *                 description: ID of the admin creating the category
 *                 example: 665f1c2e8a1b2c3d4e5f0001
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: jpg, jpeg, png or webp - maximum 5 MB
 *     responses:
 *       201:
 *         description: Category created successfully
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
 *                   example: Category created successfully !!!
 *                 data:
 *                   $ref: '#/components/schemas/Category'
 *       400:
 *         description: Not an admin, name / createbyId / image missing, category name already exists, invalid image type, or image too large
 *       401:
 *         description: Unauthorized - token missing or invalid
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// creating category post
Categoryroute.post("/createcategory", Ratelimit(
    60 * 1000,      // 1 minute window
    5,              // 5 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Authmiddleware, upload.single("image"), createcategory);

/**
 * @swagger
 * /api/auth/v2/update/{categoryid}:
 *   put:
 *     summary: Update Category
 *     description: Update a category. Admin only. createbyId and a new image are both required by the API (the old image is replaced). The name is optional.
 *     tags:
 *       - Category
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryid
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *         example: 665f1c2e8a1b2c3d4e5f1111
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - createbyId
 *               - image
 *             properties:
 *               name:
 *                 type: string
 *                 example: Fresh Vegetables
 *               createbyId:
 *                 type: string
 *                 example: 665f1c2e8a1b2c3d4e5f0001
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: jpg, jpeg, png or webp - maximum 5 MB
 *     responses:
 *       200:
 *         description: Category updated successfully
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
 *                   example: Cateegory updated successfully !!!
 *                 data:
 *                   $ref: '#/components/schemas/Category'
 *       400:
 *         description: Not an admin, createbyId or image missing, invalid image type, or image too large
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Category not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// update the categories
Categoryroute.put("/update/:categoryid", Ratelimit(
    60 * 1000,      // 1 minute window
    5,              // 5 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Authmiddleware, upload.single("image"), Updatecategory);

/**
 * @swagger
 * /api/auth/v2/allcategories:
 *   get:
 *     summary: Get All Categories
 *     description: List all product categories. Public - no token needed.
 *     tags:
 *       - Category
 *     responses:
 *       200:
 *         description: Categories fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Category'
 *                 total:
 *                   type: integer
 *                   example: 6
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// get all categories
Categoryroute.get("/allcategories", Ratelimit(
    60 * 1000,      // 1 minute window
    20,              // 20 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Getallcategories);

/**
 * @swagger
 * /api/auth/v2/categories/{id}:
 *   get:
 *     summary: Get Single Category
 *     description: Get one category by its ID. Login required.
 *     tags:
 *       - Category
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *         example: 665f1c2e8a1b2c3d4e5f1111
 *     responses:
 *       200:
 *         description: Category fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Category'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Category not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error (also returned for an invalid ID format)
 */
// get single category
Categoryroute.get("/categories/:id", Ratelimit(
    60 * 1000,      // 1 minute window
    10,              // 10 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Authmiddleware, Singlecategory);

/**
 * @swagger
 * /api/auth/v2/remove/{id}:
 *   delete:
 *     summary: Delete Category
 *     description: Delete a category and its image. Admin only.
 *     tags:
 *       - Category
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *         example: 665f1c2e8a1b2c3d4e5f1111
 *     responses:
 *       200:
 *         description: Category and image deleted
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admin can delete the category
 *       404:
 *         description: Category not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
//delete category by admins only
Categoryroute.delete("/remove/:id", Ratelimit(
    60 * 1000,      // 1 minute window
    5,              // 5 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Authmiddleware, Deletecategory);

export default Categoryroute;