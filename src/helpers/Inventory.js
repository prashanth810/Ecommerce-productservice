import mongoose from "mongoose";
import ProductModel from "../models/ProductModel.js";

const stockValue = (variantExpression) => ({
    $max: [
        { $ifNull: [`${variantExpression}.stock`, { $ifNull: [`${variantExpression}.stock_quantity`, 0] }] },
        { $ifNull: [`${variantExpression}.stock_quantity`, { $ifNull: [`${variantExpression}.stock`, 0] }] },
    ],
});

const updateVariantStock = async ({ productId, weight, quantity, direction }) => {
    const qty = Number(quantity);
    if (!mongoose.isValidObjectId(productId) || typeof weight !== "string" || !weight.trim() ||
        !Number.isSafeInteger(qty) || qty <= 0) {
        return { success: false, message: "Invalid request" };
    }

    const variantMatch = {
        $and: [
            { $eq: ["$$variant.weight", weight] },
            ...(direction < 0 ? [{ $gte: [stockValue("$$variant"), qty] }] : []),
        ],
    };

    const result = await ProductModel.updateOne(
        {
            _id: new mongoose.Types.ObjectId(productId),
            $expr: {
                $gt: [
                    {
                        $size: {
                            $filter: {
                                input: { $ifNull: ["$variants", []] },
                                as: "variant",
                                cond: variantMatch,
                            },
                        },
                    },
                    0,
                ],
            },
        },
        [
            {
                $set: {
                    variants: {
                        $map: {
                            input: { $ifNull: ["$variants", []] },
                            as: "variant",
                            in: {
                                $cond: [
                                    { $eq: ["$$variant.weight", weight] },
                                    {
                                        $let: {
                                            vars: { currentStock: stockValue("$$variant") },
                                            in: {
                                                $mergeObjects: [
                                                    "$$variant",
                                                    {
                                                        stock: { $add: ["$$currentStock", direction * qty] },
                                                        stock_quantity: { $add: ["$$currentStock", direction * qty] },
                                                    },
                                                ],
                                            },
                                        },
                                    },
                                    "$$variant",
                                ],
                            },
                        },
                    },
                },
            },
        ],
        // required by Mongoose 9 to run an aggregation pipeline update
        { updatePipeline: true }
    );

    if (result.modifiedCount === 0) {
        return {
            success: false,
            message: direction < 0 ? "Insufficient stock or product / variant not found" : "Product / variant not found",
        };
    }

    return { success: true, message: direction < 0 ? "Stock reduced" : "Stock restored" };
};

const reduceVariantStock = (payload) => updateVariantStock({ ...payload, direction: -1 });
const restoreVariantStock = (payload) => updateVariantStock({ ...payload, direction: 1 });

export { reduceVariantStock, restoreVariantStock };