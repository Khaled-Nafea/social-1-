import express from "express";
import { authRouter, userRouter } from "./Modules/index.ts";
export const IntailizationController = async (app) => {
    app.get("/", (_req, res) => {
        res.send("Hello World!");
    });
    app.use("/auth", authRouter);
    app.use("/users", userRouter);
    app.use((_req, res) => {
        res.status(404).json({ message: "Router not found" });
    });
};
export const IntailizationMiddleware = async (app) => {
    app.use(express.json());
};
