import React, { useState, useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCamera } from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import Swal from 'sweetalert2';
import './Avatar.css';

/**
 * Componente para mostrar y editar avatar de usuario
 * @param {Object} props - Propiedades del componente
 * @param {string} props.src - URL de la imagen del avatar
 * @param {string} props.alt - Texto alternativo para la imagen
 * @param {boolean} props.editable - Si se permite editar el avatar
 * @param {Object} props.style - Estilos adicionales para el contenedor
 * @param {string} props.size - Tamaño del avatar ('sm', 'md', 'lg', 'xl')
 * @param {string} props.initials - Iniciales a mostrar si no hay imagen
 * @param {string} props.userId - ID del usuario (opcional, si es diferente al usuario actual)
 * @param {Function} props.onAvatarChange - Función a ejecutar cuando se actualiza el avatar
 * @param {string} props.backgroundColor - Color de fondo para el avatar sin imagen
 */
const Avatar = ({
  src,
  alt = 'Avatar de usuario',
  editable = false,
  style = {},
  size = 'md',
  initials = '',
  userId = null,
  onAvatarChange = () => {},
  backgroundColor = '#FF7A00'
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [avatarSrc, setAvatarSrc] = useState(src);

  // Añadir este useEffect para actualizar el estado interno cuando la prop src cambie
  useEffect(() => {
    setAvatarSrc(src);
  }, [src]);

  // Determinar el tamaño del avatar según la prop size
  const getSizeClass = () => {
    switch (size) {
      case 'xs': return 'avatar-xs';
      case 'sm': return 'avatar-sm';
      case 'lg': return 'avatar-lg';
      case 'xl': return 'avatar-xl';
      default: return 'avatar-md';
    }
  };

  // Manejar la edición del avatar
  const handleEditAvatar = async (file) => {
    if (!file) {
      // Crear un input de tipo file para seleccionar una imagen
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.onchange = (e) => {
        if (e.target.files && e.target.files[0]) {
          handleEditAvatar(e.target.files[0]);
        }
      };
      fileInput.click();
      return;
    }

    // Validar tipo y tamaño del archivo
    if (!file.type.match('image.*')) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Por favor, selecciona una imagen válida (JPG, PNG, GIF)'
      });
      return;
    }

    // Verificar tamaño (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'La imagen no debe superar los 5MB'
      });
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Mostrar indicador de carga
      Swal.fire({
        title: 'Actualizando avatar',
        text: 'Por favor espera...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });
      
      // Crear FormData para subir archivo
      const formData = new FormData();
      formData.append("avatar", file);

      // Obtener el token de autenticación del localStorage
      const token = localStorage.getItem('token');
      
      // Verificar que el token existe antes de continuar
      if (!token) {
        throw new Error('No se encontró el token de autenticación');
      }

      // Determinar la URL según si se proporciona un userId o no
      const url = userId 
        ? `http://localhost:5000/api/v1/users/${userId}/avatar` 
        : "http://localhost:5000/api/v1/auth/updateavatar";

      const response = await axios.put(
        url,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            "Authorization": `Bearer ${token}`
          },
          withCredentials: true
        }
      );

      if (response.data.success) {
        // Actualizar el avatar en el componente con la URL correcta
        const newAvatarUrl = response.data.data && response.data.data.avatar 
          ? response.data.data.avatar 
          : response.data.avatar || '';
        
        setAvatarSrc(`http://localhost:5000/avatars/${newAvatarUrl}`);

        Swal.fire({
          icon: "success",
          title: "Avatar actualizado",
          text: "La imagen de perfil ha sido actualizada",
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
        });

        // Llamar a la función de callback con la nueva URL
        onAvatarChange(`http://localhost:5000/avatars/${newAvatarUrl}`);
      }
    } catch (error) {
      console.error('Error al actualizar el avatar:', error);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.error || "Ha ocurrido un error al actualizar el avatar"
      });

      // Seguimos guardando el error en el estado pero no lo mostramos en la UI
      setError(
        error.response?.data?.error ||
          "Ha ocurrido un error al actualizar el avatar"
      );
    } finally {
      setLoading(false);
    }
  };

  // En la parte del renderizado, usar avatarSrc en lugar de src
  return (
    <>
      <div className={`avatar-container ${getSizeClass()}`} style={style}>
        {avatarSrc ? (
          <img 
            src={avatarSrc} 
            alt={alt} 
            className="avatar-image" 
          />
        ) : (
          <div 
            className="avatar-initials" 
            style={{ backgroundColor }}
          >
            {initials}
          </div>
        )}
      </div>
      
      {editable && (
        <div className="avatar-actions">
          <Button 
            variant="link" 
            className="avatar-action-btn edit-btn" 
            onClick={() => handleEditAvatar()} 
            disabled={loading}
          >
            <FontAwesomeIcon icon={faCamera} />
          </Button>
        </div>
      )}
      
      {/* Eliminamos la visualización del error */}
    </>
  );
};

export default Avatar;