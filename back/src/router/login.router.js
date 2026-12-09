import { Router } from "express";
import userService from "../services/user.service.js";
import { validateLogin } from "./user.validation.js";

const loginRouter = Router();

// POST /api/login
loginRouter.post("/", validateLogin, (req, res) => {
  const result = userService.authenticate(req.body.email, req.body.password);

  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }

  res.cookie("token", result.data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production", // Utiliser HTTPS en production
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 jours
  });

  res.status(result.status).json(result.data);
});

// POST /api/login/logout
loginRouter.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
  });
  res.status(200).json({ message: "Déconnexion réussie." });
});

export default loginRouter;
