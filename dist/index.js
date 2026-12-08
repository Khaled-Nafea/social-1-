"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const app_router_1 = require("./src/app.router");
const config_service_1 = require("./config/config.service");
const app = (0, express_1.default)();
app.use(express_1.default.json());
async function main() {
    await (0, app_router_1.IntailizationController)(app);
    await (0, app_router_1.IntailizationMiddleware)(app);
    app.listen(config_service_1.PORT, () => {
        console.log(`Server is running on http://127.0.0.1:${config_service_1.PORT}`);
    });
}
main();
