import { Router } from "express";
import userController from "../controllers/userController.js";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";

const router = Router();

router.post("/register", userController.register);
router.post("/login", userController.login);
router.get("/me", auth.authUser, userController.getMe);
router.delete("/delete", auth.authUser, admin.checkAdmin, userController.deleteUser);

export default router;