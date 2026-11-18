import tableRepository from "../repository/tableMemory.repository.js";

class TableService {
  getAll() {
    return tableRepository.getAll();
  }

  getById(id) {
    return tableRepository.getById(id);
  }

  create(tableData) {
    // Vérifie si une table porte déjà ce nom (évite les doublons)
    const tableExist = tableRepository.getByNumber(tableData.number);
    if (tableExist) {
      return { status: 409, error: "Une table avec ce nom existe déjà." };
    }

    const created = tableRepository.create(tableData);
    return { status: 201, data: created };
  }

  deleteById(id) {
    return tableRepository.deleteById(id);
  }
}

export default new TableService();
