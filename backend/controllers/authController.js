import { User } from "../models/Database.js";
import Jwt from "jsonwebtoken";

export class AuthController {
  //verify the user credentials sent in the req body are valid.
  // req is a request object, res is a response object
  static async checkCredentials(req, res) {
    let user = new User({
      username: req.body.username,
      password: req.body.password,

    });

    let found = await User.findOne({
      where: {
        username: req.body.username,
        password: user.password,

      },
    });
    return found;
  }

  // Login a user
  static async login(req, res, next) {
    try {
      // Check if the user exists and the credentials are valid
      const user = await AuthController.checkCredentials(req, res);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      // Generate a JWT token for the authenticated user
      const token = AuthController.issueToken(user);
      // Return the token and user information in the response
      return res.status(200).json({
        message: "Login successful",
        token,
        user: { id: user.id, username: user.username, email: user.email },
      });
    } catch (error) {
      next(error); // Pass the error to the error handling middleware
    }
  }

  // Register a new user
  static async register(req, res, next) {
    try {
      let user = new User({
        username: req.body.username,
        password: req.body.password,
        email: req.body.email,
      });
      // Save the user to the database
      const savedUser = await user.save();
      // Return a success response with the user information
      return res.status(201).json({
        message: "User registered successfully",
        user: {
          id: savedUser.id,
          username: savedUser.username,
          email: savedUser.email,
        },
      });
    } catch (error) {
      // Handle unique constraint errors (e.g., username or email already exists)
      if (error.name === "SequelizeUniqueConstraintError") {
        return res
          .status(400)
          .json({ message: "Username or email already exists" });
      }
      next(error);
    }
  }
  // Issue a JWT token for the authenticated user
  static issueToken(user) {
    //takes the info's of the user and creates a token 
    // with a secret key and an expiration time of 24 hours. 
    // The token is sent back to the client for use in subsequent requests to authenticate the user.
    return Jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET || "chiave_segretissima_quicksketch_2026",
      { expiresIn: `${24 * 60 * 60}s` },
    );
  }
  // Verify the validity of a JWT token
  static IsTokenValid(token, callback) {
    //Invoke the verify method to check the validity of the token using the secret key.
    //if the token id valid, the request is allowed to proceed.
    Jwt.verify(
      token,
      process.env.JWT_SECRET || "chiave_segretissima_quicksketch_2026",
      callback
    );
  }
}
