import express from "express";
import cors from "cors";
import morgen from "morgan";
import ConnectionDB from "./config/ConnectionDB.js";
import Categoryroute from "./routes/Categoryroutes.js";
import Productroute from "./routes/Productroutes.js";
import Inventoryroute from "./routes/Inventoryroutes.js";
import Envs from "./utils/Envs.js";
import startGrpcServer from "./grpc/grpcServer.js";
import Feedbackroute from "./routes/Feedbackreviewroute.js";
import healthRouter from "./health/health.routes.js";
// Swagger imports
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";

const PORT = Envs.PORT;

const app = express();

app.use(express.json());
app.use(morgen("dev"));

const allowedOrigins = [
    "https://livefarmering.vercel.app",
    "http://localhost:5173",
    "http://localhost:3000",
];
app.use(cors({
    origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)),
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept", "Origin"],
}));

app.get("/", (req, res) => {
    return res.status(200).json({ success: true, message: "Product backend started !!!" });
});

// Swagger documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// connections routes for product and category
app.use("/api/auth/v2", Categoryroute);
app.use("/api/auth/v2", Inventoryroute);
app.use('/api/auth/v2', Productroute);
app.use('/api/auth/v2', Feedbackroute);


app.use("/health", healthRouter); // HEALTH (before all other routes)

ConnectionDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Product service started !!! at ${PORT}`);
        console.log(`Swagger Docs: http://localhost:${PORT}/api-docs`);
    });
    startGrpcServer();
}).catch((error) => {
    console.log("Failed to connect Product service !!!")
});