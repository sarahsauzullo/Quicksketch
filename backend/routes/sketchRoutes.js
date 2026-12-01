import express from "express";
import { SketchController } from "../controllers/sketchController.js";
import { ensureAuthenticated } from "../middleware/authMiddleware.js";

export const sketchRouter = express.Router();

// Get /api/sketches - Get all sketches (public endpoint)
sketchRouter.get("/", SketchController.getAllSketches);

// Get /api/sketches/:id - Get a specific sketch by ID (public endpoint)
sketchRouter.get("/:id", SketchController.getSketchById);

// Post /api/sketches - Create a new sketch (requires authentication)
sketchRouter.post("/", ensureAuthenticated, SketchController.createSketch);