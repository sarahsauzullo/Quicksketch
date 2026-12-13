import { Sketch, User, Guess } from "../models/Database.js";

export class StatsController {
  static async getBestDrawers(req, res, next) {
    try {
      //RANKING BEST DRAWERS
      // Fetch all users along with their sketches and guesses
      const users = await User.findAll({
        attributes: ["id", "username"],
        include: [
          {
            model: Sketch,
            as: "sketches",
            include: [
              {
                model: Guess,
                as: "guesses",
                attributes: ["isCorrect", "userId"],
              },
            ],
          },
        ],
      });

      // Initialize an array to hold the best drawers
      const bestDrawers = [];

      // Iterate through each user to calculate their sketch statistics
      for (const user of users) {
        const sketches = user.sketches || [];
        const totalSketches = sketches.length;

        // Skip users with no sketches
        if (totalSketches === 0) {
          continue;
        }

        // Count the number of sketches that have been guessed correctly by other users
        let guessedSketches = 0;
        for (const sketch of sketches) {
          const guesses = sketch.guesses || [];
          for (const guess of guesses) {
            // Check if the guess is correct and made by a different user
            if (guess.isCorrect && guess.userId !== user.id) {
              guessedSketches++;
              break;
            }
          }
        }

        // Calculate the percentage of sketches that have been guessed correctly
        const percentage = Number(
          ((guessedSketches / totalSketches) * 100).toFixed(1),
        );

        // Add the user's statistics to the bestDrawers array
        bestDrawers.push({
          id: user.id,
          username: user.username,
          totalSketches,
          guessedSketches,
          percentage,
        });
      }

      // Sort the bestDrawers array first by percentage (descending) and then by totalSketches (descending)
      bestDrawers.sort(
        (a, b) =>
          b.percentage - a.percentage || b.totalSketches - a.totalSketches,
      );
     
    // Return the rankings as a JSON response
    res.status(200).json(bestDrawers);
  }catch (error) {
      next(error);
    }
  }
  static async getBestGuessers(req, res, next) {
    try {
      //RANKING BEST GUESSERS

      const correctGuesses = await Guess.findAll({
        where:{ isCorrect: true },
        include:[
          {
            model: User,
            as: "user",
            attributes: ["id", "username"],
          }
        ]
      });

      // Create an object to hold players by their userId
      const playersById={};
      for (const guess of correctGuesses) {
        // Skip guesses that do not have an associated user
        if (!guess.user) continue;
  
        const userId = guess.user.id;

        //if the user is not already in the playersById object, 
        // add them with their id, username, and an empty array for guessedSketchesId
        if (!playersById[userId]) {
          playersById[userId] = {
            id: userId,
            username: guess.user.username,
            guessedSketchesId: [], 
          };
        }

        //add sketchId onlu if it is not already present in the guessedSketchesId array for that user
        //check if the guess.sketchId is already in the guessedSketchesId array for that user
        if (!playersById[userId].guessedSketchesId.includes(guess.sketchId)) {
          playersById[userId].guessedSketchesId.push(guess.sketchId);
        }
      }
      // Create an array to hold the best guessers
      const bestGuessers=[];
      // Iterate through the playersById object to populate the bestGuessers array
      for (const player in playersById) {
        bestGuessers.push({
          id: playersById[player].id,
          username: playersById[player].username,
          wordsGuessed: playersById[player].guessedSketchesId.length,
        });
      }
      // Sort the bestGuessers array by wordsGuessed in descending order
      bestGuessers.sort((a, b) => b.wordsGuessed - a.wordsGuessed);
      return res.status(200).json(bestGuessers);
    }catch (error) {
      next(error);
    }
  }
  static async getMyStats(req, res, next) {
    try{
      const userId = req.user.id;

      const totalSketchesCreated= await Sketch.count({
        where:{ authorId: userId }
      });
      const totalGuessAttempts= await Guess.findAll({
        where:{ userId: userId }
      });

      // Create an object to hold guesses grouped by sketchId
      const guessesBySketch={};

      // Iterate through the totalGuessAttempts to group them by sketchId
      for(const guess of totalGuessAttempts){
        const sketchId=guess.sketchId;
        // If the sketchId is not already a key in the guessesBySketch object, 
        // initialize it with an empty array
        if(!guessesBySketch[sketchId]){
          guessesBySketch[sketchId]=[];
        }
        // Push the guess into the array for that sketchId
        guessesBySketch[sketchId].push(guess);
      } 
      let wordsGuessed=0;
      let attemptsUsedToGuess=0;
      let wordsNotGuessed=0;

      // Iterate through the guessesBySketch object to calculate statistics
      for(const sketchId in guessesBySketch){
        // Get the array of guesses for the current sketchId
        const guesses=guessesBySketch[sketchId];
        let won=false;// Initialize a flag to track if the word was guessed correctly

        // Iterate through the guesses to check if any of them are correct
        for(const guess of guesses){
          
          if(guess.isCorrect===true){
            won=true;
            break; // Exit the loop if a correct guess is found
          } 
        }
       //Update the counters once one for this sketch
        if(won){
          wordsGuessed++;
          attemptsUsedToGuess+=guesses.length;
        }else if (guesses.length>=10){
          wordsNotGuessed++;
        }
      }
      return res.status(200).json({totalSketchesCreated, wordsGuessed, attemptsUsedToGuess, wordsNotGuessed});
    }catch (error) {
      next(error);
    }
  }
}
