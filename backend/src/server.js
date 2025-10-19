const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const colors = require('colors');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const errorHandler = require('./middleware/error');
const connectDB = require('./config/db');
const fileupload = require('express-fileupload'); // Import fileupload

// Cargar variables de entorno
dotenv.config();

// Conectar a la base de datos
connectDB();

// Rutas
const auth = require('./routes/auth');
const users = require('./routes/users');
// Importar rutas
const roles = require('./routes/roles');
const permissions = require('./routes/permissions');
const categories = require('./routes/categories');
const tags = require('./routes/tags');
const posts = require('./routes/posts');
const comments = require('./routes/comments'); // Añadir esta línea

const app = express();

// Body parser
app.use(express.json());

// Cookie parser
app.use(cookieParser());

// File uploading
// app.use(fileupload()); // Add fileupload middleware here

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Habilitar CORS
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Establecer carpeta estática
app.use(express.static(path.join(__dirname, '../public')));
// Cambiar la ruta para imágenes de posts
app.use('/posts', express.static(path.join(__dirname, '../public/posts')));


// Montar rutas
app.use('/api/v1/auth', auth);
app.use('/api/v1/users', users);
app.use('/api/v1/roles', roles);
app.use('/api/v1/permissions', permissions);
app.use('/api/v1/categories', categories);
app.use('/api/v1/tags', tags);
app.use('/api/v1/posts', posts);
app.use('/api/v1/comments', comments); // Añadir esta línea

// Middleware de manejo de errores
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(
  PORT,
  console.log(
    `Servidor ejecutándose en modo ${process.env.NODE_ENV} en el puerto ${PORT}`.yellow.bold
  )
);

// Manejar rechazos de promesas no capturadas
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`.red);
  // Cerrar servidor y salir del proceso
  server.close(() => process.exit(1));
});