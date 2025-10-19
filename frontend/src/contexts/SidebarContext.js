import React, { createContext, useState, useContext, useCallback, useMemo } from 'react';

const SidebarContext = createContext();

export const useSidebar = () => useContext(SidebarContext);

export const SidebarProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Usar useCallback para las funciones
  const toggleSidebar = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);
  
  const openSidebar = useCallback(() => {
    setIsOpen(true);
  }, []);
  
  const closeSidebar = useCallback(() => {
    setIsOpen(false);
  }, []);
  
  // Usar useMemo para el valor del contexto
  const value = useMemo(() => ({
    isOpen,
    toggleSidebar,
    openSidebar,
    closeSidebar
  }), [isOpen, toggleSidebar, openSidebar, closeSidebar]);
  
  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  );
};