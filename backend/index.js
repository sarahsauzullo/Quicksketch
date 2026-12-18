import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import swaggerUI from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";
import { fileURLToPath } from "node:url";
import { sketchRouter } from "./routes/sketchRoutes.js";
import { authRouter } from "./routes/authRoutes.js";
import { wordRouter } from "./routes/wordRoutes.js";
import { guessRouter } from "./routes/guessRoutes.js";
import { statsRouter } from "./routes/statsRoutes.js";

dotenv.config();
//Create an Express application
const app = express();
// Disabilita l'header X-Powered-By per prevenire la divulgazione della tecnologia
app.disable("x-powered-by");

const PORT = process.env.PORT || 3000;

//Global middleware
app.use(morgan("dev")); // Log HTTP requests to the console
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: "http://localhost:4200" }));
console.log("CORS ATTIVO PER LOCALHOST:4200"); // Allow CORS only for explicitly configured origins
app.use(express.json()); // Parse incoming JSON requests;

//generate swagger documentation
const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.1.0",
    info: {
      title: "QuickSketch REST API",
      version: "1.0.0",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: [`${fileURLToPath(new URL("./routes", import.meta.url))}/*.js`],
});
//serve swagger documentation at /api-docs endpoint
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerSpec));

//Register endpoints for sketch and auth routes
app.use("/api/sketches", sketchRouter);
app.use("/api/auth", authRouter);
app.use("/api/words", wordRouter);
app.use("/api/stats", statsRouter);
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
