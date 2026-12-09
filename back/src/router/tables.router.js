import { Router } from "express";
import tableService from "../services/table.service.js";
import { validateCreateTable } from "./tables.validation.js";
import { authenticateToken, requireAdmin } from "../middlewares/auth.middleware.js";

const tablesRouter = Router();

// GET /api/tables
tablesRouter.get("/", (req, res) => {
  res.status(200).json(tableService.getAll());
});

// GET /api/tables/:id
tablesRouter.get("/:id", (req, res) => {
  const table = tableService.getById(req.params.id);
  if (!table) {
    return res.status(404).json({ message: "Table introuvable." });
  }
  res.status(200).json(table);
});

// POST /api/tables (Réservé aux administrateurs authentifiés)
tablesRouter.post("/", authenticateToken, requireAdmin, validateCreateTable, (req, res) => {
  const result = tableService.create(req.body);
  if (result.error) {
    return res.status(result.status).json({ message: result.error });
  }
  res.status(result.status).json(result.data);
});

// DELETE /api/tables/:id (Réservé aux administrateurs authentifiés)
tablesRouter.delete("/:id", authenticateToken, requireAdmin, (req, res) => {
  const deleted = tableService.deleteById(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: "Table introuvable." });
  }
  res.status(200).json({ message: "Table supprimée avec succès." });
});

export default tablesRouter;
