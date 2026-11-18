import userRepository from "../repository/userMemory.repository.js";

class UserService {
  authenticate(email) {
    const user = userRepository.getByEmail(email);
    if (!user || !user.active) {
      return { status: 401, error: "Identifiant invalide ou compte inactif." };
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

    const newUser = userRepository.create(userData);
    return { status: 201, data: newUser };
  }

  deleteById(id) {
    return userRepository.deleteById(id);
  }
}

export default new UserService();
