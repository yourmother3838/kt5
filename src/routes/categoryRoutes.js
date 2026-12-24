import { Router } from "express";
import categoryController from "../controllers/categoryController.js";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";

const router = Router();

router.get("/", categoryController.GetAll);
router.post("/", auth.authUser, admin.checkAdmin, categoryController.CreateCategory);
router.patch("/:id", auth.authUser, admin.checkAdmin, categoryController.UpdateCategory);
router.delete("/:id", auth.authUser, admin.checkAdmin, categoryController.DeleteCategory);

export default router;