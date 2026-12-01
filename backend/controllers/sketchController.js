import { Sketch, User, Word } from "../models/Database.js";
export class SketchController {
  // Create a new sketch (requires authentication)
  static async createSketch(req, res, next) {
    try {
      //Extract the sketch data from the request body
      const { image, wordId } = req.body;
      //Get the user ID from the authenticated user (set by the ensureAuthenticated middleware)
      const authorId = req.user.id;

      //Check data is valid
      if (!image || !wordId) {
        return res
          .status(400)
          .json({ message: "Image and wordId are required" });
      }

      //Create a new sketch in the database
      const newSketch = await Sketch.create({
        image,
        wordId,
        authorId,
      });
      //Return the new sketch in the response
      return res
        .status(201)
        .json({ message: "Sketch created successfully", sketch: newSketch });
    } catch (error) {
      //If an error occurs, pass it to the next middleware
      next(error);
    }
  }

  // Get all sketches (public endpoint)
  static async getAllSketches(req, res, next) {
    try {
      //Retrieve all sketches from the database, including associated user and word information
      //findAll is a Sequelize method that retrieves all records from the Sketch table
      const sketches = await Sketch.findAll({
        //include the associated user and word information in the response
        include: [
          { model: User, as: "author", attributes: ["id", "username"] },
          { model: Word, as: "word", attributes: ["id", "text"] },
        ],
        order: [["createdAt", "DESC"]], //order the sketches by creation date in descending order
      });
      //Return the sketches in the response
      return res.status(200).json({ sketches });
    } catch(error) {
      next(error); //If an error occurs, pass it to the next middleware
    }
  }

  // Get a specific sketch by ID (public endpoint)
  static async getSketchById(req, res, next) {
    try {
      //Extract the sketch ID from the request parameters
      const sketchID = req.params.id;
      //Retrieve the sketch from the database by its primary key (ID), including associated user and word information
      const sketch = await Sketch.findByPk(sketchID, {
        include: [
          { model: User, as: "author", attributes: ["id", "username"] },
          { model: Word, as: "word", attributes: ["id", "text"] },
        ],
      });
      //If the sketch is not found, return a 404 Not Found response
      if (!sketch) {
        return res.status(404).json({ message: "Sketch not found" });
      }
      //Return the sketch in the response
      return res.status(200).json({ sketch });
    } catch (error) {
      next(error);
    }
  }
}
