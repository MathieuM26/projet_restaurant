import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

// Hache un mot de passe avec un sel (salt) aléatoire de 16 octets
export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const passwordHashed = scryptSync(String(password), salt, 64);
  return `${salt}:${passwordHashed.toString("hex")}`;
}

// Compare un mot de passe en clair avec son empreinte "salt:hash" de manière sécurisée
export function comparePassword(password, hashedPassword) {
  try {
    if (!password || !hashedPassword || !hashedPassword.includes(":")) {
      return false;
    }
    const [salt, pwd] = hashedPassword.split(":");
    const pwdBuffer = Buffer.from(pwd, "hex");
    const comparedPassword = scryptSync(String(password), salt, 64);

    if (pwdBuffer.length !== comparedPassword.length) {
      return false;
    }
    return timingSafeEqual(pwdBuffer, comparedPassword);
  } catch {
    return false;
  }
}
