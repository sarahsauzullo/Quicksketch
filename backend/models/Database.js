import { Sequelize} from "sequelize";
import {createModel as createUserModel} from "./User.js";
import {createModel as createWordModel} from "./Word.js";
import {createModel as createSketchModel} from "./Sketch.js";
import {createModel as createGuessModel} from "./Guess.js";
import 'dotenv/config.js'; // Import environment variables from .env file


export const database = new Sequelize({
  dialect: "sqlite",
  storage: process.env.DB_STORAGE || "database.sqlite", // Use environment variable or default to database.sqlite
  logging: false, // Disable logging for cleaner output
});

//invoke the createModel functions to define the models
createUserModel(database);
createWordModel(database);
createSketchModel(database);
createGuessModel(database);

//export the models for use in other parts of the application
export const { User, Word, Sketch, Guess } = database.models;

//Define the relationships between the models
// a user can have many sketches, a sketch belongs to a user 1:N
User.hasMany(Sketch, { foreignKey: "authorId", as: "sketches" });
Sketch.belongsTo(User, { foreignKey: "authorId", as: "author" });

//every sketch is associated with a word 1:N
Word.hasMany(Sketch, { foreignKey: "wordId", as: "sketches" });
Sketch.belongsTo(Word, { foreignKey: "wordId", as: "word" });

//a sketch can have many guesses, a guess belongs to a sketch 1:N
Sketch.hasMany(Guess, { foreignKey: "sketchId", as: "guesses" });
Guess.belongsTo(Sketch, { foreignKey: "sketchId", as: "sketch" });

// a user can have many guesses, a guess belongs to a user 1:N
User.hasMany(Guess, { foreignKey: "userId", as: "guesses" });
Guess.belongsTo(User, { foreignKey: "userId", as: "user" });

//synchronize the models with the database
database.sync().then(() => {
  console.log("Database & tables created!");
}).catch((error) => {
  console.error("Error creating database & tables:", error);
});


