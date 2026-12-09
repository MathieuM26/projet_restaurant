import { Router } from "express";
import userService from "../services/user.service.js";
import { validateCreateUser } from "./user.validation.js";
import { authMiddleware, requireAdmin } from "../middlewares/auth.middleware.js";

const userRouter = Router();

// GET /api/users/me (Profil de l'utilisateur connecté via son cookie/token JWT)
userRouter.get("/me", authMiddleware, (req, res) => {
  const user = userService.getById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "Utilisateur introuvable." });
  }
  res.status(200).json(user);
});

// GET /api/users
userRouter.get("/", (req, res) => {
  res.status(200).json(userService.getAllUsers());
});

// GET /api/users/:id
userRouter.get("/:id", (req, res) => {
  const user = userService.getById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: "Utilisateur introuvable." });
  }
  res.status(200).json(user);
});

// POST /api/users (Réservé aux administrateurs authentifiés)
userRouter.post("/", authMiddleware, requireAdmin, validateCreateUser, (req, res) => {
  const result = userService.create(req.body);
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  res.status(result.status).json(result.data);
});

// DELETE /api/users/:id (Réservé aux administrateurs authentifiés)
userRouter.delete("/:id", authMiddleware, requireAdmin, (req, res) => {
  const deleted = userService.deleteById(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: "Utilisateur introuvable." });
  }
  res.status(200).json({ message: "Utilisateur supprimé avec succès." });
});

export default userRouter;
