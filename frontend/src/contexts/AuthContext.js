import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';

// Crear el contexto
const AuthContext = createContext();

// Hook personalizado para usar el contexto
export const useAuth = () => useContext(AuthContext);

// Proveedor del contexto
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  // Eliminamos authChecked y usamos solo loading

  // Configurar el token en axios - usando useEffect con dependencias mínimas
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Memoizar la función loadUser para evitar recreaciones innecesarias
  const loadUser = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get('http://localhost:5000/api/v1/auth/me');
      // En la función loadUser, después de recibir la respuesta:
      if (response.data.success) {
        const userData = response.data.data;
        // Asegurar que _id siempre esté disponible
        if (userData.id && !userData._id) {
          userData._id = userData.id;
        }
        setCurrentUser(userData);
      }
    } catch (error) {
      // Si hay un error de autenticación, limpiar el token
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('token');
        setToken(null);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Cargar usuario solo una vez al iniciar o cuando cambie el token
  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Función para iniciar sesión - usando useCallback para memoización
  const login = useCallback(async (userData) => {
    setLoading(true); // Establecer loading a true al inicio
    try {
      // Asegurarse de que userData contiene los campos correctos
      if (!userData.email || !userData.password) {
        setLoading(false); // Set loading to false if validation fails
        return {
          success: false,
          error: 'El correo electrónico y la contraseña son obligatorios'
        };
      }

      const response = await axios.post('http://localhost:5000/api/v1/auth/login', userData);

      if (response.data.success) {
        const { token } = response.data;
        localStorage.setItem('token', token);
        setToken(token); // Esto activará el useEffect, pero también llamaremos loadUser directamente

        // *** Llamar y esperar loadUser explícitamente aquí ***
        await loadUser();

        // setLoading(false); // loadUser ya establece loading a false

        return response.data; // Retornar respuesta de éxito después de cargar el usuario
      } else {
        setLoading(false); // Establecer loading a false si el login falla en el backend
        return response.data; // Retornar respuesta de error del backend
      }

    } catch (error) {
      setLoading(false); // Establecer loading a false si hay un error de red u otro
      // Devolver un objeto con formato consistente
      return {
        success: false,
        error: error.response?.data?.error || 'Error al iniciar sesión. Por favor, inténtalo de nuevo.'
      };
    }
    // No se necesita un bloque finally si loading se maneja en ambos caminos (éxito/error)
  }, [loadUser]); // Añadir loadUser a las dependencias

  // Función para registrarse - usando useCallback para memoización
  const register = useCallback(async (userData) => {
    setLoading(true); // Establecer loading a true al inicio
    try {
      const response = await axios.post('http://localhost:5000/api/v1/auth/register', userData);

      if (response.data.success) {
        const { token } = response.data;
        localStorage.setItem('token', token);
        setToken(token);

        // Establecer el usuario actual inmediatamente (esto también podría beneficiarse de esperar loadUser si el backend no devuelve el usuario completo)
        // Por ahora, mantenemos la lógica original para register a menos que sea necesario cambiarla.
        if (response.data.user) {
          setCurrentUser(response.data.user);
        }

        return response.data;
      }

      return response.data;
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Error al registrarse. Por favor, inténtalo de nuevo.'
      };
    } finally {
      setLoading(false); // Establecer loading a false al finalizar
    }
  }, []);

  // Función para cerrar sesión - usando useCallback para memoización
  const logout = useCallback(() => {
    // Eliminar el token del localStorage
    localStorage.removeItem('token');
    
    // Limpiar el usuario actual
    setCurrentUser(null);
    
    // Limpiar el token
    setToken(null);
  }, []);

  // Nueva función para actualizar el usuario de forma segura - usando useCallback
  const updateCurrentUser = useCallback((newData) => {
    setCurrentUser(prev => ({ ...prev, ...newData }));
  }, []);

  // Memoizar el valor del contexto usando useMemo
  const value = useMemo(() => ({
    currentUser,
    setCurrentUser,
    updateCurrentUser,
    isAuthenticated: !!token,
    loading,
    login,
    register,
    logout,
    token, // Añadir el token aquí
  }), [currentUser, token, loading, updateCurrentUser, login, register, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
