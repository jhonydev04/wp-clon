import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1/users'; // Ajusta la URL base si es necesario

// Obtener todos los usuarios
export const getUsers = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data; // Debería contener { success: true, data: [...] }
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error.response?.data || { success: false, error: 'Error desconocido al obtener usuarios' };
  }
};

// Obtener un usuario por ID
export const getUserById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data; // Debería contener { success: true, data: { ... } }
  } catch (error) {
    console.error(`Error fetching user with ID ${id}:`, error);
    throw error.response?.data || { success: false, error: `Error desconocido al obtener usuario con ID ${id}` };
  }
};

// Crear un nuevo usuario
export const createUser = async (userData) => {
  try {
    const response = await axios.post(API_URL, userData);
    return response.data; // Debería contener { success: true, data: { ... } }
  } catch (error) {
    console.error('Error creating user:', error);
    throw error.response?.data || { success: false, error: 'Error desconocido al crear usuario' };
  }
};

// Actualizar un usuario existente
export const updateUser = async (id, userData) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, userData);
    return response.data; // Debería contener { success: true, data: { ... } }
  } catch (error) {
    console.error(`Error updating user with ID ${id}:`, error);
    throw error.response?.data || { success: false, error: `Error desconocido al actualizar usuario con ID ${id}` };
  }
};

// Eliminar un usuario
export const deleteUser = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data; // Debería contener { success: true, data: {} }
  } catch (error) {
    console.error(`Error deleting user with ID ${id}:`, error);
    throw error.response?.data || { success: false, error: `Error desconocido al eliminar usuario con ID ${id}` };
  }
};