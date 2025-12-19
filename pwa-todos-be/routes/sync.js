import express from "express";
import { TodoService } from "../services/todoService.js";

const router = express.Router();
const todoService = new TodoService();

router.post("/sync", (req, res) => {
  try {
    const result = todoService.syncTodos(req.body);
    res.json(result);
  } catch (error) {
    console.error("Sync error:", error);
    res.status(500).json({ error: "Sync failed" });
  }
});

export default router;
