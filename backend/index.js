import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import swaggerUI from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";
import { sketchRouter } from "./routes/sketchRoutes.js";
import { authRouter } from "./routes/authRoutes.js";
import { wordRouter } from "./routes/wordRoutes.js";
import { guessRouter } from "./routes/guessRoutes.js";

dotenv.config();
//Create an Express application
const app = express();
const PORT = process.env.PORT || 3000;

//Global middleware
app.use(morgan("dev")); // Log HTTP requests to the console
app.use(cors()); // Enable Cross-Origin Resource Sharing (CORS) for all routes
app.use(express.json()); // Parse incoming JSON requests;

//generate swagger documentation
const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.1.0",
    info: {
      title: "QuickSketch REST API",
      version: "1.0.0",
    },
  },
  apis: ["./routes/*.js"], // files containing annotations
});
//serve swagger documentation at /api-docs endpoint
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerSpec));

//Register endpoints for sketch and auth routes
app.use("/api/sketches", sketchRouter);
app.use("/api/auth", authRouter);
app.use("/api/words", wordRouter);
app.use("/api/sketches/:sketchId/guesses", guessRouter);

//middleware error handler
app.use((err, req, res, next) => {
  console.log(err.stack);
  res.status(err.status || 500).json({
    code: err.status || 500,
    description: err.message || "Internal Server Error",
  });
});

//Start the server and listen on the specified port
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
