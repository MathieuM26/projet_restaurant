import userRepository from "../repository/userMemory.repository.js";
import { comparePassword, hashPassword } from "../helpers/crypt.helper.js";

class UserService {
  authenticate(email, password) {
    const user = userRepository.getByEmail(email, { includePassword: true });
    if (!user || !user.active) {
      return { status: 401, error: "Email ou mot de passe incorrect." };
    }

    // Comparaison sécurisée du mot de passe en clair avec le hash stocké dans SQLite
    const isPasswordValid = comparePassword(password, user.password);
    if (!isPasswordValid) {
      return { status: 401, error: "Email ou mot de passe incorrect." };
    }

    return {
      status: 200,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }

  getAllUsers() {
    return userRepository.getAllUsers();
  }

  getById(id) {
    return userRepository.getById(id);
  }

  create(userData) {
    // Vérifie si un utilisateur possède déjà cette adresse email (évite les doublons)
    const userExist = userRepository.getByEmail(userData.email);
    if (userExist) {
      return { status: 409, error: "Un utilisateur avec cet email existe déjà." };
    }

    // Hachage du mot de passe AVANT l'enregistrement en base de données SQLite
    const hashedPassword = hashPassword(userData.password);
    const newUser = userRepository.create({
      ...userData,
      password: hashedPassword
    });
    return { status: 201, data: newUser };
  }

  deleteById(id) {
    return userRepository.deleteById(id);
  }
}

export default new UserService();
