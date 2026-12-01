import express from "express";
import {GuessController} from "../controllers/guessController.js";
import { ensureAuthenticated } from "../middleware/authMiddleware.js";

export const guessRouter = express.Router({mergeParams: true});

// Post /api/sketches/:sketchId/guesses - Create a new guess for a specific sketch (requires authentication)
guessRouter.post("/", ensureAuthenticated, GuessController.createGuess);
// Get /api/sketches/:sketchId/guesses - Get all guess attempts for a specific sketch (requires authentication)
guessRouter.get("/", ensureAuthenticated, GuessController.getGuessAttempts);

