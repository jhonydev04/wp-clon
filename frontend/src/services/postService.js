import axios from 'axios';

// Base URL for API requests
const API_URL = 'http://localhost:5000/api/v1';

// Get all posts with pagination and filtering
export const getPosts = async (page = 1, limit = 10, filters = {}) => {
  try {
    // Build query parameters
    const queryParams = new URLSearchParams();
    queryParams.append('page', page);
    queryParams.append('limit', limit);
    
    // Add filters to query params
    Object.entries(filters).forEach(([key, value]) => {
      if (value) queryParams.append(key, value);
    });
    
    const response = await axios.get(`${API_URL}/posts?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al obtener los posts' };
  }
};

// Get a single post by ID
export const getPost = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/posts/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al obtener el post' };
  }
};

// Create a new post
export const createPost = async (postData) => {
  try {
    // Usar la misma constante API_URL para mantener consistencia
    const response = await axios.post(`${API_URL}/posts`, postData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al crear el post' };
  }
};

export const updatePost = async (id, postData) => {
  try {
    // Usar la misma constante API_URL para mantener consistencia
    const response = await axios.put(`${API_URL}/posts/${id}`, postData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al actualizar el post' };
  }
};

// Delete a post
export const deletePost = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/posts/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al eliminar el post' };
  }
};

// Change post status (publish, draft, etc.)
export const changePostStatus = async (id, status) => {
  try {
    const response = await axios.patch(`${API_URL}/posts/${id}/status`, { status });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al cambiar el estado del post' };
  }
};

// Get post categories
export const getCategories = async () => {
  try {
    const response = await axios.get(`${API_URL}/categories`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data || { error: 'Error al obtener las categorías' };
  }
};