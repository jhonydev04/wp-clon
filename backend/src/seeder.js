const fs = require('fs');
const mongoose = require('mongoose');
const colors = require('colors');
const dotenv = require('dotenv');

// Cargar variables de entorno
dotenv.config();

// Cargar modelos
const Role = require('./models/Role');
const User = require('./models/User');

// Conectar a la base de datos
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Datos de roles predeterminados
const roles = [
  {
    name: 'superadmin',
    description: 'Superadministrador con acceso total al sistema'
  },
  {
    name: 'admin',
    description: 'Administrador con acceso completo al sistema'
  },
  {
    name: 'editor',
    description: 'Editor con permisos para gestionar contenido'
  },
  {
    name: 'autor',
    description: 'Autor con permisos para crear y editar su propio contenido'
  },
  {
    name: 'subscriptor',
    description: 'Subscriptor con permisos básicos de lectura'
  }
];

// Importar datos
const importData = async () => {
  try {
    // Limpiar la colección de roles (pero mantener los usuarios)
    await Role.deleteMany();
    
    // Crear roles
    await Role.insertMany(roles);
    
    console.log('Datos importados...'.green.inverse);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Eliminar datos
const deleteData = async () => {
  try {
    await Role.deleteMany();
    await User.deleteMany();
    
    console.log('Datos eliminados...'.red.inverse);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Procesar argumentos de línea de comandos
if (process.argv[2] === '-i') {
  importData();
} else if (process.argv[2] === '-d') {
  deleteData();
} else {
  console.log('Por favor, usa -i para importar o -d para eliminar datos'.yellow);
  process.exit();
}