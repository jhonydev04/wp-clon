import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1';

// Obtener todas las categorías
export const getCategories = async () => {
  try {
    const response = await axios.get(`${API_URL}/categories`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al obtener las categorías' };
  }
};

// Obtener una categoría por ID
export const getCategory = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/categories/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al obtener la categoría' };
  }
};

// Crear una nueva categoría
export const createCategory = async (categoryData) => {
  try {
    const response = await axios.post(`${API_URL}/categories`, categoryData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al crear la categoría' };
  }
};

// Actualizar una categoría existente
export const updateCategory = async (id, categoryData) => {
  try {
    const response = await axios.put(`${API_URL}/categories/${id}`, categoryData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al actualizar la categoría' };
  }
};

// Eliminar una categoría
export const deleteCategory = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/categories/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al eliminar la categoría' };
  }
};