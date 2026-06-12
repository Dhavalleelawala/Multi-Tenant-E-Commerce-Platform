import { Router } from "express";
import storeController from "../controllers/storeController.js";
router.post("/", storeController.createStore);
router.get("/", storeController.getAllStores);
router.get("/:id", storeController.getStore);
router.put("/:id", storeController.updateStore);
router.delete("/:id", storeController.deleteStore);
const router = Router();

export default router;