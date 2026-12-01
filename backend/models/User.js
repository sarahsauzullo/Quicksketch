import { DataTypes } from "sequelize";
import { createHash} from "crypto";
export function createModel(database) {
    return database.define("User", {
        id:{
            type : DataTypes.INTEGER,
            primaryKey : true,
            autoIncrement : true
        },

        username: {
            type: DataTypes.STRING,
            allowNull: false, // username is required
            unique: true,
        },

        email: {
            type: DataTypes.STRING,
            allowNull: false, // email is required
            unique: true,
            validate: {isEmail: true}
        },

        password: {
            type: DataTypes.STRING,
            allowNull: false, // password is required
            //setter function
            set(value) {
                // create an object of the createHash class and pass the hashing algorithm to be used as a parameter
                let hashedPassword = createHash('sha256');
                // hashedPassword.update(value) pass the value to be hashed in plain
                //.digest('hex') convert the hashed value to hexadecimal format
                //this.setDataValues save the hashed password in the database
                this.setDataValue('password', hashedPassword.update(value).digest('hex'));
            }
        }
    });
};