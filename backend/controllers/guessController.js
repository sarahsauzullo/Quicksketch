import { Guess, Sketch, Word  } from "../models/Database.js";
export class GuessController {
  // Create a new guess (requires authentication)
  static async createGuess(req, res, next) {
    try {
      //Extract sketchId from the request parameters 
      // and attemptedText from the request body
      const { sketchId } = req.params;
      const { attemptedText } = req.body;
      //Get the user ID from the authenticated user
      const userId = req.user.id;

      if (!attemptedText) {
        return res.status(400).json({ message: "attemptedText is required" });
      }

      //Get the sketch from the database by its primary key (ID)
      const sketch = await Sketch.findByPk(sketchId, {
        include: [{ model: Word, as: "word" }],
      });

      if (!sketch) {
        return res.status(404).json({ message: "Sketch not found" });
      }

      //Calcuate the attemptNumber
      const previousCount = await Guess.count({
        where: {
          sketchId: sketchId,
          userId: userId,
        },
      });
      const attemptNumber = previousCount + 1;

      //Check if the answer is correct
      const correctWord = sketch.word.text.trim().toLowerCase();
      const userGuess = attemptedText.trim().toLowerCase();
      const isCorrect = userGuess === correctWord;

      //Create a new guess in the database
      const newGuess = await Guess.create({
        attemptedText,
        attemptNumber,
        isCorrect,
        sketchId,
        userId,
      });

      //Return the new guess in the response
      return res
        .status(201)
        .json({
          message: "Guess created successfully",
          isCorrect,
          guess: newGuess,
        });
    } catch (error) {
      //If an error occurs, pass it to the next middleware
      next(error);
    }
  }
  //Cronology of the guess attempts for a specific sketch and user
  static async getGuessAttempts(req, res, next) {
    try {
      const { sketchId } = req.params;
      const guesses = await Guess.findAll({
        where: { sketchId },
        order: [["createdAt", "DESC"]],
      });
      return res.status(200).json({ guesses });
    } catch (error) {
      next(error);
    }
  }
}
