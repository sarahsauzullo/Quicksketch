import express from "express";
import { SketchController } from "../controllers/sketchController.js";
import { ensureAuthenticated } from "../middleware/authMiddleware.js";

export const sketchRouter = express.Router();

// Get /api/sketches - Get all sketches (public endpoint)
/**
 * @swagger
 * /api/sketches:
 *   get:
 *     summary: Get all sketches
 *     description: Returns all public sketches.
 *     tags:
 *       - Sketches
 *     responses:
 *       200:
 *         description: A list of sketches.
 *       500:
 *         description: Server error.
 */
sketchRouter.get("/", SketchController.getAllSketches);

// Get /api/sketches/:id - Get a specific sketch by ID (public endpoint)
/**
 * @swagger
 * /api/sketches/{id}:
 *   get:
 *     summary: Get a sketch by ID
 *     description: Returns a specific sketch by its ID.
 *     tags:
 *       - Sketches
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The sketch ID.
 *     responses:
 *       200:
 *         description: The requested sketch.
 *       404:
 *         description: Sketch not found.
 *       500:
 *         description: Server error.
 */
sketchRouter.get("/:id", SketchController.getSketchById);

// Post /api/sketches - Create a new sketch (requires authentication)
/**
 * @swagger
 * /api/sketches:
 *   post:
 *     summary: Create a new sketch
 *     description: Creates a new sketch for the authenticated user.
 *     tags:
 *       - Sketches
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Sketch created successfully.
 *       400:
 *         description: Invalid sketch data.
 *       401:
 *         description: Authentication required.
 *       500:
 *         description: Server error.
 */
sketchRouter.post("/", ensureAuthenticated, SketchController.createSketch);