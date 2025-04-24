const Express = require("express");
const App = Express();
const Cors = require("cors");
const Morgan = require("morgan");
const Dotenv = require("dotenv");
const Path = require("path");
const HealthCheck = require("express-healthcheck");

Dotenv.config({ path: __dirname + "/.env" });

const HOST = process.env.HOST || "0.0.0.0";
const PORT = process.env.PORT || 7777;

App.use(Cors());
App.use(Express.json());
App.use(Express.urlencoded({ extended: true }));
App.use(Express.static("public"));
App.set("view engine", "ejs");
App.use(Morgan("dev"));

const Server = App.listen(PORT, HOST, () =>
    console.log(`Server is running in port : ${PORT}`)
);

// Routes
const Router = require("./routes");
App.use("/api", Router);

const startTime = Date.now();
App.use(
    "/api/health-check",
    HealthCheck({
        healthy: () => {
            function formatUptime(uptimeInSeconds) {
                const hours = Math.floor(uptimeInSeconds / 3600);
                const minutes = Math.floor((uptimeInSeconds % 3600) / 60);
                const seconds = Math.floor(uptimeInSeconds % 60);
                return `${hours}h ${minutes}m ${seconds}`;
            }

            const healthStatus = process.env.HEALTH_STATUS;
            const databaseStatus = process.env.DB_STATUS
                ? Boolean(process.env.DB_STATUS)
                : false;
            const uptimeInSeconds = Math.floor((Date.now() - startTime) / 1000);
            const uptimeFormatted = formatUptime(uptimeInSeconds);

            return {
                healthy: healthStatus,
                database: databaseStatus,
                uptime: process.uptime(),
                uptimeFormatted: uptimeFormatted,
                version: process.env.APP_VERSION || null,
            };
        },
    })
);
