import React, { useMemo } from 'react';
import { Redirect } from 'wouter';
import { useAuth } from '../../contexts/AuthContext';

const PrivateRoute = ({ component: Component, ...rest }) => {
  const { isAuthenticated, loading } = useAuth();
  
  // Usar useMemo para evitar renderizaciones innecesarias
  const renderedComponent = useMemo(() => {
    if (loading) {
      return (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      );
    }
    
    if (!isAuthenticated) {
      return <Redirect to="/login" />;
    }
    
    return <Component {...rest} />;
  }, [Component, isAuthenticated, loading, rest]);
  
  return renderedComponent;
};

export default React.memo(PrivateRoute);