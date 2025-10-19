import React, { useState, useRef, useEffect } from 'react';
import Login from './Login';
import Register from './Register';
import './css/Auth.css';

const AuthDropdown = ({ isOpen, onClose, position }) => {
  // Siempre inicializamos con showLogin en true para que siempre muestre el login primero
  const [showLogin, setShowLogin] = useState(true);
  const dropdownRef = useRef(null);

  // Importante: Resetear el estado a login cada vez que se abre el dropdown
  useEffect(() => {
    if (isOpen) {
      setShowLogin(true);
    }
  }, [isOpen]);

  // Cerrar el dropdown al hacer clic fuera de él
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Si no está abierto, no renderizar nada
  if (!isOpen) return null;

  // Calcular la posición del dropdown
  const style = position ? {
    top: `${position.top}px`,
    left: `${position.left}px`,
  } : {};

  return (
    <div className="auth-dropdown" style={style} ref={dropdownRef}>
      {showLogin ? (
        <Login 
          onClose={onClose} 
          showRegister={() => setShowLogin(false)} 
        />
      ) : (
        <Register 
          onClose={onClose} 
          showLogin={() => setShowLogin(true)} 
        />
      )}
    </div>
  );
};

export default AuthDropdown;