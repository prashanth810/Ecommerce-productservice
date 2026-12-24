import crypto from "crypto";
import express from "express";
import Envs from "../utils/Envs.js";
import { reduceVariantStock, restoreVariantStock } from "../helpers/Inventory.js";

const Inventoryroute = express.Router();

const hasValidInternalKey = (providedKey) => {
    const expectedKey = Envs.INTERNAL_GRPC_KEY;
    if (!expectedKey || typeof providedKey !== "string") return false;

    const provided = Buffer.from(providedKey);
    const expected = Buffer.from(expectedKey);
    return provided.length === expected.length && crypto.timingSafeEqual(provided, expected);
};

Inventoryroute.post("/internal/inventory/:operation", async (req, res) => {
    if (!hasValidInternalKey(req.get("x-internal-key"))) {
        return res.status(401).json({ success: false, message: "Not allowed" });
    }

    const updateStock = req.params.operation === "reduce"
        ? reduceVariantStock
        : req.params.operation === "restore"
            ? restoreVariantStock
            : null;

    if (!updateStock) {
        return res.status(404).json({ success: false, message: "Unknown inventory operation" });
    }

    try {
        const result = await updateStock(req.body || {});
        return res.status(result.success ? 200 : 409).json(result);
    } catch (error) {
        console.error("Internal inventory update failed:", error.message);
        return res.status(500).json({ success: false, message: "Inventory update failed" });
    }
});

export default Inventoryroute;
