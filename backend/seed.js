import { database, Word } from "./models/Database.js";
//Words to be seeded into the database
const initialWords = [
  "cat",
  "dog",
  "house",
  "tree",
  "car",
  "bicycle",
  "Sun",
  "Moon",
  "Star",
  "Cloud",
  "owl",
  "fish",
  "bird",
];

async function seedDatabase() {
  try {
    //make sure that the database is synchronized before seeding
    await database.sync(); //

    console.log("Popoulating the database with initial words...");

    //Insert words into the database if they don't already exist
    for (const text of initialWords) {
      //pause the execution of the code until sqlite finishes the operation
      await Word.findOrCreate({
        //findOrCreate is a sequelize method that finds a word
        // in the database or creates it if it doesn't exist
        where: { text }, //search for the word in the database
      });
    }
    console.log("Database seeded successfully.");
  } catch (error) {
    console.error("Error seeding the database:", error);
  } finally {
    //close the database connection after seeding
    await database.close();
  }
}
//call the seedDatabase function to populate the database with initial words
seedDatabase();
