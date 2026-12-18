import swaggerJsdoc from "swagger-jsdoc";
import path from "path";
import { fileURLToPath } from "url";
import Envs from "../utils/Envs.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "Product Microservice API",
            version: "1.0.0",
            description: "Swagger documentation for the Category, Product and Feedback (rating & review) APIs",
        },

        servers: [
            {
                // uses the PORT from your .env file
                url: `http://localhost:${Envs.PORT || 2001}`,
                description: "Local Development Server",
            },
            // Add your deployed (Render) URL here when you want to test live:
            // { url: "https://your-product-service.onrender.com", description: "Production Server" },
        ],

        // JWT Authentication
        components: {
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Enter the JWT token you got from the Auth service login API",
                },
            },

            schemas: {
                ApiResponse: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string", example: "Operation successful" },
                    },
                },

                ErrorResponse: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: false },
                        message: { type: "string", example: "Something went wrong !!!" },
                    },
                },

                Category: {
                    type: "object",
                    properties: {
                        _id: { type: "string", example: "665f1c2e8a1b2c3d4e5f1111" },
                        name: { type: "string", example: "Vegetables" },
                        imageurl: { type: "string", example: "http://res.cloudinary.com/demo/image/upload/v1/categories/veg.jpg" },
                        createbyId: { type: "string", example: "665f1c2e8a1b2c3d4e5f0001" },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" },
                    },
                },

                Variant: {
                    type: "object",
                    description: "One weight / pack size of a product. Prices are stored as strings.",
                    properties: {
                        weight: { type: "string", example: "500g" },
                        original_price: { type: "string", example: "80" },
                        selling_price: { type: "string", description: "Cannot be greater than original_price", example: "65" },
                        discount_price: { type: "string", example: "" },
                        stock: { type: "integer", example: 50 },
                        stock_quantity: { type: "integer", description: "Always the same as stock", example: 50 },
                    },
                },

                Coupon: {
                    type: "object",
                    properties: {
                        code: { type: "string", example: "FRESH10" },
                        discount_type: { type: "string", enum: ["PERCENTAGE", "FIXED", "UPTO"], example: "PERCENTAGE" },
                        discount_value: { type: "number", example: 10 },
                        applicable_weights: { type: "array", items: { type: "string" }, example: ["500g", "1kg"] },
                        min_order: { type: "string", example: "200" },
                        is_active: { type: "boolean", example: true },
                    },
                },

                NutritionFacts: {
                    type: "object",
                    properties: {
                        serving_size: { type: "string", example: "100g" },
                        calories: { type: "string", example: "18" },
                        total_fat: { type: "string", example: "0.2g" },
                        saturated_fat: { type: "string", example: "0g" },
                        trans_fat: { type: "string", example: "0g" },
                        cholesterol: { type: "string", example: "0mg" },
                        sodium: { type: "string", example: "5mg" },
                        total_carbohydrates: { type: "string", example: "3.9g" },
                        dietary_fiber: { type: "string", example: "1.2g" },
                        sugars: { type: "string", example: "2.6g" },
                        protein: { type: "string", example: "0.9g" },
                    },
                },

                Product: {
                    type: "object",
                    properties: {
                        _id: { type: "string", example: "665f1c2e8a1b2c3d4e5f6a7b" },
                        name: { type: "string", example: "Organic Tomatoes" },
                        description: { type: "string", example: "Fresh farm tomatoes" },
                        about_product: { type: "array", items: { type: "string" }, example: ["Grown without pesticides", "Hand picked"] },
                        storage_instructions: { type: "string", example: "Store in a cool dry place" },
                        nutrition_facts: { $ref: "#/components/schemas/NutritionFacts" },
                        thumbnail: { type: "string", example: "http://res.cloudinary.com/demo/image/upload/v1/products/thumb.jpg" },
                        images: { type: "array", items: { type: "string" } },
                        category: {
                            description: "Category ID, or the full category object when populated",
                            oneOf: [
                                { type: "string", example: "665f1c2e8a1b2c3d4e5f1111" },
                                { $ref: "#/components/schemas/Category" },
                            ],
                        },
                        createdby: { type: "string", example: "665f1c2e8a1b2c3d4e5f0001" },
                        variants: { type: "array", items: { $ref: "#/components/schemas/Variant" } },
                        coupons: { type: "array", items: { $ref: "#/components/schemas/Coupon" } },
                        rating: { type: "string", description: "Average rating (kept in sync with the feedback APIs)", example: "4.5" },
                        total_reviews: { type: "string", example: "12" },
                        is_active: { type: "boolean", example: true },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" },
                    },
                },

                ProductPagination: {
                    type: "object",
                    properties: {
                        totalProducts: { type: "integer", example: 42 },
                        totalPages: { type: "integer", example: 5 },
                        currentPage: { type: "integer", example: 1 },
                        limit: { type: "integer", example: 10 },
                        hasNextPage: { type: "boolean", example: true },
                        hasPrevPage: { type: "boolean", example: false },
                    },
                },

                Feedback: {
                    type: "object",
                    properties: {
                        _id: { type: "string", example: "665f1c2e8a1b2c3d4e5f2222" },
                        product: { type: "string", example: "665f1c2e8a1b2c3d4e5f6a7b" },
                        user: { type: "string", example: "665f1c2e8a1b2c3d4e5f0001" },
                        userName: { type: "string", example: "Prashanth" },
                        rating: { type: "number", minimum: 1, maximum: 5, example: 4.5 },
                        comment: { type: "string", minLength: 3, maxLength: 500, example: "Very fresh and good quality" },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" },
                    },
                },

                FeedbackSummary: {
                    type: "object",
                    properties: {
                        averageRating: { type: "number", example: 4.3 },
                        totalReviews: { type: "integer", example: 12 },
                        breakdown: {
                            type: "object",
                            description: "Number of feedbacks per star (4.5 counts in the 5 star bucket)",
                            properties: {
                                1: { type: "integer", example: 0 },
                                2: { type: "integer", example: 1 },
                                3: { type: "integer", example: 2 },
                                4: { type: "integer", example: 5 },
                                5: { type: "integer", example: 4 },
                            },
                        },
                    },
                },
            },
        },

        tags: [
            { name: "Category", description: "Product categories (create / update / delete are admin only)" },
            { name: "Product", description: "Create, update, delete, list, search and view products (create needs admin or vendor)" },
            { name: "Feedback", description: "Ratings and reviews of products" },
        ],
    },

    // Read Swagger comments from route files
    apis: [
        path.join(__dirname, "../routes/*.js").replace(/\\/g, "/"),
    ],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;