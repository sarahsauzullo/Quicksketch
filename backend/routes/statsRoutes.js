import express from "express";
import { StatsController } from "../controllers/statsController.js";
import { ensureAuthenticated } from "../middleware/authMiddleware.js";

export const statsRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Statistics
 *     description: Ranking e statistiche degli utenti
 */

/**
 * @swagger
 * /api/stats/ranking/drawers:
 *   get:
 *     summary: Recupera la classifica dei migliori disegnatori
 *     tags: [Statistics]
 *     responses:
 *       200:
 *         description: Classifica dei disegnatori
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       500:
 *         description: Errore interno del server
 */
statsRouter.get("/ranking/drawers", StatsController.getBestDrawers);

/**
 * @swagger
 * /api/stats/ranking/guessers:
 *   get:
 *     summary: Recupera la classifica dei migliori giocatori
 *     tags: [Statistics]
 *     responses:
 *       200:
 *         description: Classifica dei giocatori
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       500:
 *         description: Errore interno del server
 */
statsRouter.get("/ranking/guessers", StatsController.getBestGuessers);

/**
 * @swagger
 * /api/stats/my-stats:
 *   get:
 *     summary: Recupera le statistiche dell'utente autenticato
 *     tags: [Statistics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiche dell'utente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       401:
 *         description: Utente non autenticato
 *       500:
 *         description: Errore interno del server
 */
statsRouter.get("/my-stats", ensureAuthenticated, StatsController.getMyStats);
