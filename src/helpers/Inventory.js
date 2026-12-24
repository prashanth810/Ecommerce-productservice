import mongoose from "mongoose";
import ProductModel from "../models/ProductModel.js";

const normalizeWeight = (value) =>
    String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");

const resolveVariantWeight = async (productId, weight) => {
    const product = await ProductModel.findById(productId).select("variants").lean();
    if (!product || !Array.isArray(product.variants)) return null;

    const exact = product.variants.find((variant) => String(variant.weight) === String(weight));
    if (exact) return exact;

    const target = normalizeWeight(weight);
    return product.variants.find((variant) => normalizeWeight(variant.weight) === target) || null;
};

const updateVariantStock = async ({ productId, weight, quantity, direction }) => {
    const qty = Number(quantity);
    if (!mongoose.isValidObjectId(productId) || typeof weight !== "string" || !weight.trim() ||
        !Number.isSafeInteger(qty) || qty <= 0) {
        return { success: false, message: "Invalid request" };
    }

    const matchedVariant = await resolveVariantWeight(productId, weight.trim());
    if (!matchedVariant) {
        return { success: false, message: "Product / variant not found" };
    }

    const targetWeight = matchedVariant.weight;
    const stockFilter = direction < 0
        ? { stock: { $gte: qty }, stock_quantity: { $gte: qty } }
        : {};

    let updatedProduct = await ProductModel.findOneAndUpdate(
        {
            _id: new mongoose.Types.ObjectId(productId),
            variants: { $elemMatch: { weight: targetWeight, ...stockFilter } },
        },
        {
            $inc: {
                "variants.$[variant].stock": direction * qty,
                "variants.$[variant].stock_quantity": direction * qty,
            },
        },
        {
            arrayFilters: [{ "variant.weight": targetWeight }],
            new: true,
        }
    ).select("variants").lean();

    // Fallback for legacy/unsynced records where only one of stock / stock_quantity is >= qty
    if (!updatedProduct && direction < 0) {
        const currentStock = Number(matchedVariant.stock);
        const currentQty = Number(matchedVariant.stock_quantity);
        const effectiveStock = Math.max(
            Number.isFinite(currentStock) ? currentStock : 0,
            Number.isFinite(currentQty) ? currentQty : 0
        );

        if (effectiveStock >= qty) {
            const nextStock = effectiveStock - qty;
            updatedProduct = await ProductModel.findOneAndUpdate(
                {
                    _id: new mongoose.Types.ObjectId(productId),
                    variants: {
                        $elemMatch: {
                            weight: targetWeight,
                            $or: [{ stock: { $gte: qty } }, { stock_quantity: { $gte: qty } }],
                        },
                    },
                },
                {
                    $set: {
                        "variants.$[variant].stock": nextStock,
                        "variants.$[variant].stock_quantity": nextStock,
                    },
                },
                {
                    arrayFilters: [{ "variant.weight": targetWeight }],
                    new: true,
                }
            ).select("variants").lean();
        }
    }

    if (!updatedProduct) {
        return {
            success: false,
            message: direction < 0 ? "Insufficient stock or product / variant not found" : "Product / variant not found",
        };
    }

    const updatedVariant = updatedProduct.variants.find((variant) => variant.weight === targetWeight);
    if (!updatedVariant) {
        return { success: false, message: "Product / variant not found" };
    }

    return {
        success: true,
        message: direction < 0 ? "Stock reduced" : "Stock restored",
        data: {
            productId: String(updatedProduct._id),
            weight: updatedVariant.weight,
            stock: updatedVariant.stock,
            stock_quantity: updatedVariant.stock_quantity,
        },
    };
};

const reduceVariantStock = (payload) => updateVariantStock({ ...payload, direction: -1 });
const restoreVariantStock = (payload) => updateVariantStock({ ...payload, direction: 1 });

export { reduceVariantStock, restoreVariantStock };