import express from "express";
import { stockAnalyzer, getTopPerformers } from "../controllers/stock.controller.js";

const router = express.Router();

// IMPORTANT: This route must come BEFORE /:symbol to avoid matching "top-performers" as a symbol
router.get("/top-performers", getTopPerformers);

router.get("/:symbol", stockAnalyzer);

export default router;
