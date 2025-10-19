import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

// Configurar el token para las solicitudes autenticadas
const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }
};

// Obtener todos los permisos
export const getPermissions = async () => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.get(`${API_URL}/permissions`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al obtener permisos' };
  }
};

// Obtener un permiso específico
export const getPermission = async (id) => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.get(`${API_URL}/permissions/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al obtener el permiso' };
  }
};

// Crear un nuevo permiso
export const createPermission = async (permissionData) => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.post(`${API_URL}/permissions`, permissionData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al crear el permiso' };
  }
};

// Actualizar un permiso existente
export const updatePermission = async (id, permissionData) => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.put(`${API_URL}/permissions/${id}`, permissionData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al actualizar el permiso' };
  }
};

// Eliminar un permiso
export const deletePermission = async (id) => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.delete(`${API_URL}/permissions/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al eliminar el permiso' };
  }
};