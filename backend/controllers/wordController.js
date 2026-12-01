import {Word} from "../models/Database.js";
import {Sequelize} from "sequelize";

export class WordController {
    // Get a random word from the database
    static async getRandomWord(req, res, next) {
        try{
            const randomWord = await Word.findOne({
                order: Sequelize.literal('RANDOM()')
            });
            if (!randomWord) {
                return res.status(404).json({ message: "No word found" });
            }
            return res.status(200).json({ word: randomWord });
        } catch (error) {
            next(error);   
        }
    }

    //Get the set of all words in the database
    static async getAllWords(req, res, next) {
        try {
            const words = await Word.findAll();
            return res.status(200).json({ words });
        } catch (error) {
            next(error);
        }
    }
}