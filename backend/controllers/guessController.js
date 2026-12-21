import { Guess, Sketch, Word } from "../models/Database.js";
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

      if (!attemptedText || !attemptedText.trim()) {
        return res.status(400).json({ message: "attemptedText is required" });
      }

      //Get the sketch from the database by its primary key (ID)
      const sketch = await Sketch.findByPk(sketchId, {
        include: [{ model: Word, as: "word" }],
      });

      //If the sketch does not exist, return a 404 error
      if (!sketch) {
        return res.status(404).json({ message: "Sketch not found" });
      }

      //Check if the user is trying to guess their own sketch
      if (sketch.authorId === userId) {
        return res
          .status(403)
          .json({ message: "You cannot guess your own sketch" });
      }

      //Calcuate the attemptNumber
      const previousCount = await Guess.count({
        where: {
          sketchId: sketchId,
          userId: userId,
        },
      });

      //Check if the user has already reached the maximum number of attempts (10)
      if (previousCount >= 10) {
        return res
          .status(409)
          .json({ message: "Maximum number of attempts reached" });
      }
      //Check if the user has already guessed correctly for this sketch
      const previousCorrectGuesses = await Guess.findOne({
        where: {
          sketchId: sketchId,
          userId: userId,
          isCorrect: true,
        },
      });

      if (previousCorrectGuesses) {
        return res.status(409).json({
          message: "You have already guessed correctly for this sketch",
        });
      }

      //Check if the answer is correct
      const attemptNumber = previousCount + 1;
      const correctWord = sketch.word.text.trim().toLowerCase();
      const userGuess = attemptedText.trim().toLowerCase();
      const isCorrect = userGuess === correctWord;
      const lost = !isCorrect && attemptNumber >= 10;

      //Create a new guess in the database
      const guess = await Guess.create({
        attemptedText: attemptedText.trim(),
        attemptNumber,
        isCorrect,
        sketchId,
        userId,
      });

      //Return the new guess in the response
      const result = {
        message: "guess created successfully",
        isCorrect,
        lost,
        attemptUsed: attemptNumber,
        attemptRemaining: 10 - attemptNumber,
        guess,
      };

      //If the user has lost, include the correct solution in the response
      if (lost) {
        result.solution = sketch.word.text;
      }
      return res.status(201).json(result);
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
        where: { sketchId, userId: req.user.id },
        order: [["attemptNumber", "DESC"]],
      });
      const won = guesses.some((guess) => guess.isCorrect);
      const lost = !won && guesses.length >= 10;
      const response = { guesses };
      if (lost || won) {
        const sketch = await Sketch.findByPk(sketchId, {
          include: [{ model: Word, as: "word" }],
        });
        if (sketch?.word) {
          response.solution = sketch.word.text;
        }
      }
      return res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}
