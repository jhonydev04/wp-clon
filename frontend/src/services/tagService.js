import axios from 'axios';

const API_URL = `${process.env.REACT_APP_API_URL}/api/v1/tags`;

export const getTags = async () => {
  const response = await axios.get(API_URL);// Agrega esta línea para verificar los datos recibidos desde el servid
  return response.data.data;
};

export const searchTags = async (query) => {
  const response = await axios.get(`${API_URL}/search?name=${query}`);
  return response.data.data;
};

export const createTag = async (tagData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  const response = await axios.post(API_URL, tagData, config);
  return response.data.data;
};

export const updateTag = async (id, tagData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  const response = await axios.put(`${API_URL}/${id}`, tagData, config);
  return response.data;
};

export const deleteTag = async (id, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  const response = await axios.delete(`${API_URL}/${id}`, config);
  return response.data;
};