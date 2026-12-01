import { DataTypes } from "sequelize";
export function createModel(database) {
  database.define("Sketch", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    //contains the image of the sketch exported from Canvas
    image: {
      type: DataTypes.TEXT,
      allowNull: false, // image is required
    },
  });
};
