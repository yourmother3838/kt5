import { Router } from "express";
import carController from "../controllers/carController.js";
import auth from "../middleware/auth.js";

const router = Router();

router.get("/", carController.getAll);
router.get("/:id", carController.getOne);
router.post("/", auth.authUser, carController.createCar);
router.patch("/:id", auth.authUser, carController.updateCar);
router.delete("/:id", auth.authUser, carController.delete);

export default router;