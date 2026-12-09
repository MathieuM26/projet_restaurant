import jwt from "jsonwebtoken";

// Middleware d'authentification JWT : lit le cookie HttpOnly "token" (ou le header Authorization: Bearer)
export function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

    const token = req.cookies?.token || bearerToken;

    if (!token) {
      return res.status(401).json({ error: "Access denied. No token provided." });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: "JWT_SECRET is not configured" });
    }

    const decoded = jwt.verify(token, secret);
    req.user = decoded; // Attache les infos utilisateur décodées à la requête
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token." });
  }
}

// Middleware qui restreint l'accès aux utilisateurs ayant le rôle Admin
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "Admin") {
    return res.status(403).json({ error: "Accès réservé aux administrateurs." });
  }
  next();
}
