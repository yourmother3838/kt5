import express from "express";
import path from "path";
import fileUpload from "express-fileupload";
import { fileURLToPath } from "url";
import cors from "cors";
import connectDB from "./src/config/db.js";
import userRoutes from "./src/routes/userRoutes.js";
import carRoutes from "./src/routes/carRoutes.js";
import categoryRoutes from "./src/routes/categoryRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(fileUpload({ createParentPath: true }));
app.use("/uploads", express.static(path.resolve(__dirname, "uploads")));

app.use("/api/users", userRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/categories", categoryRoutes);

connectDB();

const PORT = 5000;

app.listen(PORT, () => {
  console.log("Сервер успешно запущен: " + PORT);
});