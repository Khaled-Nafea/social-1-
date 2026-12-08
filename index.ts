import express from "express";
import { IntailizationController, IntailizationMiddleware } from "./src/app.router";
import { PORT } from "./config/config.service";

const app = express();
app.use(express.json());

async function main(): Promise<void> {
  await IntailizationController(app);
  await IntailizationMiddleware(app);

  app.listen(PORT, () => {
    console.log(`Server is running on http://127.0.0.1:${PORT}`);
  });
}

main();