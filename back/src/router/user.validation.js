import { isEmail, isNotEmpty, minLength } from "class-validator";

// Validation de la connexion utilisateur (POST /api/users/login)
export function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!isNotEmpty(email)) {
    return res.status(400).json({ error: "L'adresse email est requise." });
  }
  if (!isEmail(String(email).trim())) {
    return res.status(400).json({ error: "Le format de l'adresse email est invalide." });
  }
  if (!isNotEmpty(password)) {
    return res.status(400).json({ error: "Le mot de passe est requis." });
  }

  next();
}

// Validation de la création d'un utilisateur (POST /api/users)
export function validateCreateUser(req, res, next) {
  const { name, email, password } = req.body;

  if (!isNotEmpty(name) || !isNotEmpty(email) || !isNotEmpty(password)) {
    return res.status(400).json({ error: "Nom, email et mot de passe sont obligatoires." });
  }
  if (!isEmail(String(email).trim())) {
    return res.status(400).json({ error: "Le format de l'adresse email est invalide." });
  }
  if (!minLength(String(password), 6)) {
    return res.status(400).json({ error: "Le mot de passe doit contenir au moins 6 caractères." });
  }

  next();
}
