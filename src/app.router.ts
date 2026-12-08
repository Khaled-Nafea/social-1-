import express from "express";
import { authRouter,userRouter } from "./Modules/index.js";
import connectDB from "./DB/connection.js";
import { redisConnection } from "./DB/redis.connection.js";
import { globalErrorHandler } from "./Middleware/global_errorHandler.js";

export const IntailizationController = async (app: express.Application): Promise<void> => {

  await connectDB();
  await redisConnection();

  app.get("/", (_req, res) => {
    res.send("Hello World!");
  });

  app.use("/v1/auth", authRouter);
  app.use("/v1/users", userRouter);

  app.use((_req, res) => {
    res.status(404).json({ message: "Router not found" });
  });
  app.use(globalErrorHandler);

};

export const IntailizationMiddleware = async (app: express.Application): Promise<void> => {
  app.use(express.json());
};

