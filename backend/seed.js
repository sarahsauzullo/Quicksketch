import { database, Word } from "./models/Database.js";
//Words to be seeded into the database
const initialWords = [
  "Cat",
  "Dog",
  "House",
  "Tree",
  "Car",
  "Bicycle",
  "Sun",
  "Moon",
  "Star",
  "Cloud",
  "Owl",
  "Fish",
  "Bird",
  // Animali
  "Butterfly",
  "Elephant",
  "Turtle",
  "Frog",
  "Rabbit",
  "Bear",
  "Lion",
  "Penguin",
  "Shark",
  "Snake",
  "Spider",
  "Bee",
  "Whale",
  "Snail",
  // Natura e meteo
  "Flower",
  "Cactus",
  "Mushroom",
  "Mountain",
  "Volcano",
  "Rainbow",
  "Lightning",
  "Snowflake",
  "Leaf",
  "Island",
  "Wave",
  // Cibo e bevande
  "Apple",
  "Banana",
  "Strawberry",
  "Watermelon",
  "Cherry",
  "Pineapple",
  "Lemon",
  "Carrot",
  "Pizza",
  "Burger",
  "Cake",
  "Cupcake",
  "Donut",
  "Cookie",
  "Cheese",
  "Egg",
  "Coffee",
  // Oggetti quotidiani
  "Book",
  "Pencil",
  "Scissors",
  "Clock",
  "Key",
  "Lamp",
  "Chair",
  "Table",
  "Bed",
  "Door",
  "Window",
  "Umbrella",
  "Glasses",
  "Hat",
  "Shoe",
  "Crown",
  "Ring",
  "Candle",
  "Gift",
  "Balloon",
  // Tech, musica e trasporti
  "Phone",
  "Laptop",
  "Camera",
  "Headphones",
  "Guitar",
  "Piano",
  "Drum",
  "Airplane",
  "Rocket",
  "Boat",
  "Train",
  "Bus",
  "Helicopter",
  // Luoghi, simboli e vario
  "Castle",
  "Bridge",
  "Lighthouse",
  "Tent",
  "Snowman",
  "Ghost",
  "Robot",
  "Heart",
  "Anchor",
  "Sword",
  "Kite",
  "Diamond",
];

async function seedDatabase() {
  try {
    //make sure that the database is synchronized before seeding
    await database.sync();
    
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
