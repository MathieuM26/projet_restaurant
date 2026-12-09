import jwt from "jsonwebtoken";

// Middleware qui vérifie la présence et la validité du token JWT (Header: Authorization: Bearer <token>)
export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;

  if (!token) {
    return res.status(401).json({ error: "Token d'authentification manquant." });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ error: "JWT_SECRET is not configured" });
  }

  try {
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide ou expiré." });
  }
}

// Middleware qui restreint l'accès aux utilisateurs ayant le rôle Admin
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "Admin") {
    return res.status(403).json({ error: "Accès réservé aux administrateurs." });
  }
  next();
}
