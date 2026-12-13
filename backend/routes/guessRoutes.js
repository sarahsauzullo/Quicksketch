import express from "express";
import { GuessController } from "../controllers/guessController.js";
import { ensureAuthenticated } from "../middleware/authMiddleware.js";

export const guessRouter = express.Router({ mergeParams: true });

/**
 * @swagger
 * /api/sketches/{sketchId}/guesses:
 *   post:
 *     summary: Crea un nuovo tentativo per uno sketch
 *     tags:
 *       - Guesses
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sketchId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID dello sketch
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - attemptedText
 *             properties:
 *               attemptedText:
 *                 type: string
 *                 example: casa
 *     responses:
 *       201:
 *         description: Tentativo creato con successo
 *       400:
 *         description: Dati della richiesta non validi
 *       401:
 *         description: Utente non autenticato
 *       404:
 *         description: Sketch non trovato
 */
// Post /api/sketches/:sketchId/guesses - Create a new guess for a specific sketch (requires authentication)
guessRouter.post("/", ensureAuthenticated, GuessController.createGuess);

/**
 * @swagger
 * /api/sketches/{sketchId}/guesses:
 *   get:
 *     summary: Recupera tutti i tentativi di uno sketch
 *     tags:
 *       - Guesses
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sketchId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID dello sketch
 *     responses:
 *       200:
 *         description: Lista dei tentativi dello sketch
 *       401:
 *         description: Utente non autenticato
 *       404:
 *         description: Sketch non trovato
 */
// Get /api/sketches/:sketchId/guesses - Get all guess attempts for a specific sketch (requires authentication)
guessRouter.get("/", ensureAuthenticated, GuessController.getGuessAttempts);
