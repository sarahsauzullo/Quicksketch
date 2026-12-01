import { DataTypes } from "sequelize";
export function createModel(database) {
  return database.define("Word", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    text: {
      type: DataTypes.STRING,
      allowNull: false, // text is required
      unique: true, // text must be unique
    },
  });
};
