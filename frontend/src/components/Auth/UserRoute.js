import React from 'react';
import { Redirect } from 'wouter';
import { useAuth } from '../../contexts/AuthContext';

const UserRoute = ({ component: Component, ...rest }) => {
  const { currentUser, loading } = useAuth();
  
  // Si está cargando, mostrar un indicador de carga
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }
  
  // Si no hay usuario autenticado, redirigir al login
  if (!currentUser) {
    return <Redirect to="/login" />;
  }
  
  // Si el usuario es superadmin o admin, redirigir al dashboard de admin
  if (currentUser.role && (currentUser.role.name === 'superadmin' || currentUser.role.name === 'admin')) {
    return <Redirect to="/admin/dashboard" />;
  }
  
  // Si es un usuario normal, mostrar el componente
  return <Component {...rest} />;
};

export default UserRoute;