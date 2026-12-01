import { DataTypes } from "sequelize";
export function createModel(database) {
  database.define("Guess", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    //contains the text of the guess attempted by the user
    attemptedText:{
        type: DataTypes.STRING,
        allowNull: false, // attemptedText is required
    },
    isCorrect: {
        type: DataTypes.BOOLEAN,
        allowNull: false, // isCorrect is required
    },
    //contains the number of attempts made by the user to guess the word
    attemptNumber: {
        type: DataTypes.INTEGER,
        allowNull: false, // attemptNumber is required
    }
  });
}