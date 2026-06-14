import { Router } from "express";
import {
  createStore,
  deleteStore,
  getAllStores,
  getStore,
  updateStore,
} from "../controllers/storeController.js";

const router = Router();

router.post("/", createStore);
router.get("/", getAllStores);
router.get("/:id", getStore);
router.put("/:id", updateStore);
router.delete("/:id", deleteStore);

export default router;