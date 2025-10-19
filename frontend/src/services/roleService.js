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

// Obtener todos los roles
export const getRoles = async () => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.get(`${API_URL}/roles`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al obtener roles' };
  }
};

// Obtener un rol específico
export const getRole = async (id) => {
  try {
    const response = await axios.get(`http://localhost:5000/api/v1/roles/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al obtener el rol' };
  }
};

// Crear un nuevo rol
export const createRole = async (roleData) => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.post(`${API_URL}/roles`, roleData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al crear el rol' };
  }
};

// Actualizar un rol existente
export const updateRole = async (id, roleData) => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.put(`${API_URL}/roles/${id}`, roleData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al actualizar el rol' };
  }
};

// Eliminar un rol
export const deleteRole = async (id) => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.delete(`${API_URL}/roles/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al eliminar el rol' };
  }
};

// Asignar permisos a un rol
export const assignPermissionsToRole = async (roleId, permissionIds) => {
  try {
    const token = localStorage.getItem('token');
    setAuthToken(token);
    
    const response = await axios.put(`${API_URL}/roles/${roleId}/permissions`, { permissions: permissionIds });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, error: 'Error al asignar permisos al rol' };
  }
};