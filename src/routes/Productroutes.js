import express from "express";
import Authmiddleware from "../middlewares/Authmiddleware.js";
import { Createproduct, Deleteproduct, Getallproducts, Getproductsoncategory, handlesearchproducts, Singleproduct, Updateproduct } from "../controllers/Productcontroller.js";
import { upload } from "../config/Cloudinary.js";
import Ratelimit from "../middlewares/Ratelimit.js";


const Productroute = express.Router();

/** 
 * @swagger
 * /api/auth/v2/createproduct:
 *   post:
 *     summary: Create Product
 *     description: >
 *       Create a product with a thumbnail and optional extra images. Admin or vendor only. In multipart form-data,
 *       variants, coupons, about_product and nutrition_facts are sent as JSON strings. Every variant needs weight,
 *       original_price and selling_price (selling price cannot be higher than the original price).
 *     tags:
 *       - Product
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
 *               - description
 *               - category
 *               - variants
 *               - thumbnail
 *             properties:
 *               name:
 *                 type: string
 *                 description: Must be unique
 *                 example: Organic Tomatoes
 *               description:
 *                 type: string
 *                 example: Fresh farm tomatoes
 *               category:
 *                 type: string
 *                 description: Category ID
 *                 example: 665f1c2e8a1b2c3d4e5f1111
 *               variants:
 *                 type: string
 *                 description: JSON array of variants
 *                 example: '[{"weight":"500g","original_price":80,"selling_price":65,"stock":50},{"weight":"1kg","original_price":150,"selling_price":120,"stock":30}]'
 *               coupons:
 *                 type: string
 *                 description: Optional JSON array of coupons
 *                 example: '[{"code":"FRESH10","discount_type":"PERCENTAGE","discount_value":10,"applicable_weights":["500g"],"min_order":"200"}]'
 *               about_product:
 *                 type: string
 *                 description: Optional - JSON array, or one point per line
 *                 example: '["Grown without pesticides","Hand picked"]'
 *               storage_instructions:
 *                 type: string
 *                 example: Store in a cool dry place
 *               nutrition_facts:
 *                 type: string
 *                 description: Optional JSON object
 *                 example: '{"serving_size":"100g","calories":"18","protein":"0.9g"}'
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *                 description: Required - jpg, jpeg, png, webp or gif, max 5 MB
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Optional extra images, max 5 MB each
 *     responses:
 *       201:
 *         description: Product created successfully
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
 *                   example: Product created successfully !!!
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       400:
 *         description: Product name already exists, not admin/vendor, category not found, missing field, invalid variants, selling price above original price, or thumbnail missing/invalid
 *       401:
 *         description: Unauthorized
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// create product
Productroute.post("/createproduct", Ratelimit(
    60 * 1000,      // 1 minute window
    5,              // 5 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Authmiddleware, upload.any("product"), Createproduct)

/**
 * @swagger
 * /api/auth/v2/updateproduct/{id}:
 *   put:
 *     summary: Update Product
 *     description: >
 *       Update a product. Only the product owner or an admin can do it. Send only the fields you want to change.
 *       Sending a new thumbnail replaces the old one, and sending new images replaces all old images.
 *     tags:
 *       - Product
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *         example: 665f1c2e8a1b2c3d4e5f6a7b
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Organic Tomatoes
 *               description:
 *                 type: string
 *                 example: Fresh farm tomatoes
 *               category:
 *                 type: string
 *                 example: 665f1c2e8a1b2c3d4e5f1111
 *               variants:
 *                 type: string
 *                 description: JSON array - replaces all variants
 *                 example: '[{"weight":"500g","original_price":80,"selling_price":60,"stock":40}]'
 *               coupons:
 *                 type: string
 *                 description: JSON array - replaces all coupons
 *                 example: '[]'
 *               about_product:
 *                 type: string
 *                 example: '["Grown without pesticides"]'
 *               storage_instructions:
 *                 type: string
 *                 example: Keep refrigerated
 *               nutrition_facts:
 *                 type: string
 *                 example: '{"serving_size":"100g","calories":"18"}'
 *               is_active:
 *                 type: boolean
 *                 example: true
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Product updated successfully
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
 *                   example: Product updated successfully!
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       400:
 *         description: Invalid variants, selling price above original price, or invalid image type / size
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only the owner of the product or admin can update it
 *       404:
 *         description: Product or category not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// update product
Productroute.put("/updateproduct/:id", Ratelimit(
    60 * 1000,      // 1 minute window
    5,              // 5 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Authmiddleware, upload.any("product"), Updateproduct);

/**
 * @swagger
 * /api/auth/v2/deleteproduct/{id}:
 *   delete:
 *     summary: Delete Product
 *     description: Delete a product. Only the product owner or an admin can do it.
 *     tags:
 *       - Product
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *         example: 665f1c2e8a1b2c3d4e5f6a7b
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admin or product owner can delete products
 *       404:
 *         description: Product not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// delete produscts
Productroute.delete("/deleteproduct/:id", Ratelimit(
    60 * 1000,      // 1 minute window
    5,              // 5 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Authmiddleware, Deleteproduct);

/**
 * @swagger
 * /api/auth/v2/allproducts:
 *   get:
 *     summary: Get All Products
 *     description: Paginated list of products, newest first. Public - no token needed. Can be filtered by category, active status and a name search.
 *     tags:
 *       - Product
 *     parameters:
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
 *         description: Products per page
 *       - in: query
 *         name: category
 *         required: false
 *         schema:
 *           type: string
 *         description: Only products of this category ID
 *       - in: query
 *         name: is_active
 *         required: false
 *         schema:
 *           type: boolean
 *         description: Filter by active / inactive
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search in the product name
 *     responses:
 *       200:
 *         description: Products fetched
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
 *                   example: Products fetched successfully !!!
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *                 count:
 *                   type: integer
 *                   description: Number of products on this page
 *                   example: 10
 *                 pagination:
 *                   $ref: '#/components/schemas/ProductPagination'
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// all products
Productroute.get("/allproducts", Ratelimit(
    60 * 1000,      // 1 minute window
    40,              // 40 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Getallproducts);

/**
 * @swagger
 * /api/auth/v2/product/{id}:
 *   get:
 *     summary: Get Single Product
 *     description: Get one product (with its category) by ID. Public - no token needed.
 *     tags:
 *       - Product
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *         example: 665f1c2e8a1b2c3d4e5f6a7b
 *     responses:
 *       200:
 *         description: Product found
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
 *                   example: Product found successfully !!!
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error (also returned for an invalid ID format)
 */
// get single product
Productroute.get("/product/:id", Ratelimit(
    60 * 1000,      // 1 minute window
    40,              // 40 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Singleproduct);

/**
 * @swagger
 * /api/auth/v2/category/{id}:
 *   get:
 *     summary: Get Products by Category
 *     description: Paginated list of the products of one category. Public - no token needed.
 *     tags:
 *       - Product
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *         example: 665f1c2e8a1b2c3d4e5f1111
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
 *         description: Products per page
 *     responses:
 *       200:
 *         description: Products fetched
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
 *                     $ref: '#/components/schemas/Product'
 *                 count:
 *                   type: integer
 *                   example: 10
 *                 pagination:
 *                   $ref: '#/components/schemas/ProductPagination'
 *       404:
 *         description: Category not found
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error (also returned for an invalid ID format)
 */
// get products based on ghe category
Productroute.get("/category/:id", Ratelimit(
    60 * 1000,      // 1 minute window
    20,              // 20 attempts
    5 * 60 * 1000   // 5 minute cooldown
), Getproductsoncategory);

/**
 * @swagger
 * /api/auth/v2/products:
 *   get:
 *     summary: Search Products
 *     description: Search products by keyword in the name, description and about_product. Each word of the search is matched separately. Public - no token needed.
 *     tags:
 *       - Product
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Keywords to search for
 *         example: tomato
 *       - in: query
 *         name: category
 *         required: false
 *         schema:
 *           type: string
 *         description: Only products of this category ID
 *       - in: query
 *         name: is_active
 *         required: false
 *         schema:
 *           type: boolean
 *         description: Filter by active / inactive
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
 *         description: Products per page
 *     responses:
 *       200:
 *         description: Products fetched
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
 *                   example: Products fetched successfully!
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *                 count:
 *                   type: integer
 *                   example: 3
 *                 pagination:
 *                   $ref: '#/components/schemas/ProductPagination'
 *       429:
 *         description: Too many requests (rate limit)
 *       500:
 *         description: Internal server error
 */
// search products by keyword
Productroute.get("/products", Ratelimit(
    60 * 1000,      // 1 minute window
    20,              // 20 attempts
    5 * 60 * 1000   // 5 minute cooldown
), handlesearchproducts);

export default Productroute;