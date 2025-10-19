import api from './api';

const commentService = {
  getComments: async (postId) => {
    try {
      // Eliminado el '/api' inicial
      const response = await api.get(`/v1/posts/${postId}/comments`);
      return response.data.data; // Devuelve el array de comentarios
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  },

  addComment: async (postId, commentData) => {
    try {
      // Eliminado el '/api' inicial
      const response = await api.post(`/v1/posts/${postId}/comments`, commentData);
      return response.data.data; // Devuelve el comentario recién creado (poblado)
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  },

  // Puedes añadir funciones para update y delete si las necesitas en el frontend
  // Nueva función para obtener comentarios por usuario (requiere endpoint en backend)
  getUserComments: async () => {
    try {
      // Asumiendo que el backend tiene un endpoint para obtener comentarios del usuario autenticado
      const response = await api.get('/v1/users/me/comments'); 
      return response.data.data; // Asumiendo que la respuesta es similar a getComments
    } catch (error) {
      console.error('Error fetching user comments:', error);
      throw error;
    }
  },
  
  // Nueva función para obtener todos los comentarios (para administradores)
  getAllComments: async () => {
    try {
      const response = await api.get('/v1/comments/all');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching all comments:', error);
      throw error;
    }
  },
  
  // Nueva función para eliminar un comentario
  deleteComment: async (commentId) => {
    try {
      const response = await api.delete(`/v1/comments/${commentId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  },

  // Nueva función para actualizar un comentario
  updateComment: async (commentId, commentData) => {
    try {
      // Asegurarse de que commentData es el objeto con los campos a actualizar (ej: { content: 'nuevo contenido' })
      const response = await api.put(`/v1/comments/${commentId}`, commentData);
      return response.data.data; // Asumiendo que el backend devuelve el comentario actualizado
    } catch (error) {
      console.error('Error updating comment:', error);
      throw error;
    }
  }
};

export default commentService;