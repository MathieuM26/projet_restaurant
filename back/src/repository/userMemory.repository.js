import db from "../database/sqlite.js";
import { hashPassword } from "../helpers/crypt.helper.js";

const DEFAULT_USERS = [
  {
    id: "1",
    name: "Mathieu Moerman",
    email: "mathieu.moerman@restaurant.be",
    defaultPassword: "admin123",
    role: "Admin",
    active: true
  },
  {
    id: "2",
    name: "Sarah Vasseur",
    email: "sarah.vasseur@restaurant.be",
    defaultPassword: "staff123",
    role: "Staff",
    active: true
  },
  {
    id: "3",
    name: "Julien Mercier",
    email: "julien.mercier@restaurant.be",
    defaultPassword: "staff123",
    role: "Staff",
    active: true
  },
  {
    id: "4",
    name: "Émilie Leclerc",
    email: "emilie.leclerc@restaurant.be",
    defaultPassword: "staff123",
    role: "Staff",
    active: true
  }
];

class UserRepository {
  constructor() {
    this.seedIfEmpty();
    this.ensureHashedPasswords();
  }

  seedIfEmpty() {
    const { count } = db.prepare("SELECT COUNT(*) AS count FROM users").get();
    if (count === 0) {
      const insert = db.prepare(
        "INSERT INTO users (id, name, email, password, role, active) VALUES (?, ?, ?, ?, ?, ?)"
      );
      for (const u of DEFAULT_USERS) {
        insert.run(
          u.id,
          u.name,
          u.email,
          hashPassword(u.defaultPassword),
          u.role,
          u.active ? 1 : 0
        );
      }
    }
  }

  // Migration : initialise un mot de passe haché pour les utilisateurs existants sans mot de passe
  ensureHashedPasswords() {
    const rows = db.prepare("SELECT id, role, password FROM users WHERE password = '' OR password IS NULL").all();
    if (rows.length === 0) return;

    const update = db.prepare("UPDATE users SET password = ? WHERE id = ?");
    for (const row of rows) {
      const defaultPwd = row.role === "Admin" ? "admin123" : "staff123";
      update.run(hashPassword(defaultPwd), row.id);
    }
  }

  // Par sécurité, on ne renvoie jamais le hash du mot de passe sauf si includePassword = true (pour le login)
  mapRow(row, includePassword = false) {
    if (!row) return null;
    const user = {
      id: String(row.id),
      name: row.name,
      email: row.email,
      role: row.role,
      active: Boolean(row.active)
    };
    if (includePassword) {
      user.password = row.password;
    }
    return user;
  }

  getAllUsers() {
    const rows = db.prepare("SELECT * FROM users ORDER BY CAST(id AS INTEGER) ASC").all();
    return rows.map(r => this.mapRow(r));
  }

  getById(id) {
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(String(id));
    return this.mapRow(row);
  }

  getByEmail(email, { includePassword = false } = {}) {
    if (!email) return null;
    const row = db
      .prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)")
      .get(String(email).trim());
    return this.mapRow(row, includePassword);
  }

  create(userData) {
    const { maxId } = db
      .prepare("SELECT COALESCE(MAX(CAST(id AS INTEGER)), 0) AS maxId FROM users")
      .get();

    const newId = String(Number(maxId) + 1);
    const role = userData.role || "Staff";
    const active = userData.active !== undefined ? Boolean(userData.active) : true;

    db.prepare(
      "INSERT INTO users (id, name, email, password, role, active) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(
      newId,
      userData.name,
      String(userData.email).trim(),
      userData.password,
      role,
      active ? 1 : 0
    );

    return {
      id: newId,
      name: userData.name,
      email: String(userData.email).trim(),
      role,
      active
    };
  }

  update(id, data) {
    const existing = this.getById(id);
    if (!existing) return null;

    const updated = { ...existing, ...data };
    db.prepare(
      "UPDATE users SET name = ?, email = ?, role = ?, active = ? WHERE id = ?"
    ).run(
      updated.name,
      updated.email,
      updated.role,
      updated.active ? 1 : 0,
      String(id)
    );
    return updated;
  }

  deleteById(id) {
    const result = db.prepare("DELETE FROM users WHERE id = ?").run(String(id));
    return result.changes > 0;
  }
}

export default new UserRepository();
