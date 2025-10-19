import React from 'react';
import { useNavigate } from 'wouter';
import { useAuth } from '../../contexts/AuthContext';

export const useAuthNavigation = () => {
  const navigate = useNavigate();
  const { logout: authLogout } = useAuth();

  const logout = () => {
    authLogout();
    navigate('/');
  };

  return { logout };
};