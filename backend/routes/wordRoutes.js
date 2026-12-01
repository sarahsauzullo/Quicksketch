import express from "express";
import { WordController } from "../controllers/wordController.js";
import { ensureAuthenticated } from "../middleware/authMiddleware.js";

export const wordRouter = express.Router();

/**
 * @swagger
 * /api/words/random:
 *   get:
 *     summary: Get a random word
 *     tags: [Words]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A randomly selected word
 *       401:
 *         description: Unauthorized
 */
wordRouter.get("/random", ensureAuthenticated, WordController.getRandomWord);

/**
 * @swagger
 * /api/words:
 *   get:
 *     summary: Get all words
 *     tags: [Words]
 *     responses:
 *       200:
 *         description: List of all words
 */
wordRouter.get("/", WordController.getAllWords);
