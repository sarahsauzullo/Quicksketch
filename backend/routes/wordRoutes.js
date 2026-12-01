import express from "express";
import { WordController } from "../controllers/wordController.js";
import { ensureAuthenticated } from "../middleware/authMiddleware.js";
 
export const wordRouter = express.Router();

// Get /api/words/random - Get a random word 
wordRouter.get("/random", ensureAuthenticated, WordController.getRandomWord);

// Get /api/words - Get all words 
wordRouter.get("/", WordController.getAllWords);