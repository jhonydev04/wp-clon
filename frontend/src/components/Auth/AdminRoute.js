import React from 'react';
import { Redirect } from 'wouter';
import { useAuth } from '../../contexts/AuthContext';

const AdminRoute = ({ component: Component, ...rest }) => {
  const { isAuthenticated, loading, currentUser } = useAuth();

  if (loading) return null; // Or a spinner

  // Allow access to admin and superadmin
  return isAuthenticated && (currentUser?.role?.name === 'admin' || currentUser?.role?.name === 'superadmin') ? (
    <Component {...rest} />
  ) : (
    <Redirect to="/" />
  );
};

export default AdminRoute;