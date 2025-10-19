// Función de utilidad que devuelve el encabezado de autorización con el token JWT
// Utilizado por los archivos de servicio para realizar solicitudes API autenticadas

export default function authHeader() {
  const token = localStorage.getItem('token');
  
  if (token) {
    return { Authorization: `Bearer ${token}` };
  } else {
    return {};
  }
}