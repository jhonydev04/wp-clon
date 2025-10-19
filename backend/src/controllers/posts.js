const Post = require('../models/Post');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const advancedResults = require('../middleware/advancedResults');
const path = require('path'); // Import path
// const { v4: uuidv4 } = require('uuid'); // Import uuid for unique filenames

// @desc    Obtener todos los posts
// @route   GET /api/v1/posts
// @access  Public (o Private si requiere autenticación)
exports.getPosts = asyncHandler(async (req, res, next) => {
  // Si usas advancedResults middleware, la respuesta ya estará en res.advancedResults
  res.status(200).json(res.advancedResults);
});

// @desc    Obtener un post específico
// @route   GET /api/v1/posts/:id
// @access  Public (o Private)
exports.getPost = asyncHandler(async (req, res, next) => {
  // Modificar la consulta para poblar los campos 'author' y 'categories'
  const post = await Post.findById(req.params.id)
    .populate({
      path: 'author', // Nombre del campo a poblar
      select: 'first_name last_name avatar' // Campos del autor que queremos incluir
    })
    .populate({
      path: 'categories', // Nombre del campo a poblar (es un array)
      select: 'name' // Campos de la categoría que queremos incluir
    })
    .populate({
      path: 'tags',
      select: 'name' // Campos de la categoría que queremos incluir
    });

  if (!post) {
    return next(
      new ErrorResponse(`Post no encontrado con id ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: post
  });
});

// @desc    Obtener todos los posts de un usuario por su ID
// @route   GET /api/v1/posts/user/:userId
// @access  Public (o Private si se requiere)
exports.getUserPosts = asyncHandler(async (req, res, next) => {
  const posts = await Post.find({ author: req.params.userId })
    .populate({
      path: 'author',
      select: 'first_name last_name avatar'
    })
    .populate({
      path: 'categories',
      select: 'name'
    });

  res.status(200).json({
    success: true,
    count: posts.length,
    data: posts
  });
});

// @desc    Crear un nuevo post
// @route   POST /api/v1/posts
// @access  Private
exports.createPost = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  // Assuming 'protect' middleware populates req.user

  if (!req.user || !req.user.id) {
      return next(new ErrorResponse('User not authenticated', 401));
  }
  req.body.author = req.user.id;

  // Handle categories: frontend sends an array of IDs
  if (req.body['categories[]']) {
    // Si es un solo valor, convertirlo en array
    if (!Array.isArray(req.body['categories[]'])) {
      req.body.categories = [req.body['categories[]']];
    } else {
      req.body.categories = req.body['categories[]'];
    }
    // Eliminar el campo original
    delete req.body['categories[]'];
  } else if (req.body.category) {
    // Mantener compatibilidad con el código anterior
    req.body.categories = [req.body.category];
    delete req.body.category;
  } else {
    req.body.categories = []; // Asegurar que categories es un array incluso si está vacío
  }

  // Handle featured image upload
  if (req.file) { // Cambiado de req.files && req.files.featuredImage a req.file
    const featuredImage = req.file; // Cambiado de req.files.featuredImage a req.file

    // Check file type
    if (!featuredImage.mimetype.startsWith('image')) {
      return next(new ErrorResponse('Please upload an image file', 400));
    }

    // Multer ya maneja el nombre del archivo y lo guarda en la ubicación configurada
    // featuredImage.name = `photo_${uuidv4()}${path.parse(featuredImage.name).ext}`;
    // featuredImage.mv(`${process.env.FILE_UPLOAD_PATH}/posts/${featuredImage.name}`, async err => {
    //   if (err) {
    //     console.error(err);
    //     return next(new ErrorResponse('Problem with file upload', 500));
    //   }

      // Guardar solo el nombre del archivo en la base de datos
      req.body.featuredImage = featuredImage.filename; // Multer guarda el nombre de archivo en .filename

      // Create the post after the file is moved
      // console.log(req.body); // Agrega esta línea para verificar el contenid
      const post = await Post.create(req.body);

      res.status(201).json({
        success: true,
        data: post
      });
    // });
  } else {
    // Si no se sube una imagen, usar la imagen por defecto (solo el nombre)
    req.body.featuredImage = 'post_default.jpg';
    
    // Crear el post con la imagen por defecto
    const post = await Post.create(req.body);

    res.status(201).json({
      success: true,
      data: post
    });
  }
});

// @desc    Actualizar un post
// @route   PUT /api/v1/posts/:id
// @access  Private
exports.updatePost = asyncHandler(async (req, res, next) => {
  let post = await Post.findById(req.params.id);

  if (!post) {
    return next(
      new ErrorResponse(`Post no encontrado con id ${req.params.id}`, 404)
    );
  }

  // Verificar permisos (comentado como en el código original)
  // if (post.user.toString() !== req.user.id && req.user.role !== 'admin') {
  //   return next(
  //     new ErrorResponse(
  //       `Usuario ${req.user.id} no autorizado para actualizar este post`,
  //       401
  //     )
  //   );
  // }

  // Manejar categorías: frontend envía un array de IDs
  if (req.body['categories[]']) {
    // Si es un solo valor, convertirlo en array
    if (!Array.isArray(req.body['categories[]'])) {
      req.body.categories = [req.body['categories[]']];
    } else {
      req.body.categories = req.body['categories[]'];
    }
    // Eliminar el campo original
    delete req.body['categories[]'];
  } else if (req.body.category) {
    // Mantener compatibilidad con el código anterior
    req.body.categories = [req.body.category];
    delete req.body.category;
  }

  // Manejar la carga de imagen destacada
  if (req.file) { // Cambiado de req.files && req.files.featuredImage a req.file
    const featuredImage = req.file; // Cambiado de req.files.featuredImage a req.file

    // Verificar tipo de archivo
    if (!featuredImage.mimetype.startsWith('image')) {
      return next(new ErrorResponse('Por favor, sube un archivo de imagen', 400));
    }

    // Multer ya maneja el nombre del archivo y lo guarda en la ubicación configurada
    // featuredImage.name = `photo_${uuidv4()}${path.parse(featuredImage.name).ext}`;

    // Eliminar la imagen anterior si no es la predeterminada
    if (post.featuredImage && post.featuredImage !== 'post_default.jpg') {
      const imagePath = path.join(process.env.FILE_UPLOAD_PATH, 'posts', post.featuredImage);
      const fs = require('fs');
      
      // Verificar si el archivo existe antes de intentar eliminarlo
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
        console.log(`Imagen anterior eliminada: ${post.featuredImage}`);
      }
    }

    // Multer ya mueve el archivo, solo necesitamos guardar el nombre en la base de datos
    // featuredImage.mv(`${process.env.FILE_UPLOAD_PATH}/posts/${featuredImage.name}`, async err => {
    //   if (err) {
    //     console.error(err);
    //     return next(new ErrorResponse('Problema con la carga de archivos', 500));
    //   }

      // Guardar solo el nombre del archivo en la base de datos
      req.body.featuredImage = featuredImage.filename; // Multer guarda el nombre de archivo en .filename

      // Actualizar el post después de mover el archivo
      post = await Post.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      });

      res.status(200).json({
        success: true,
        data: post
      });
    // });
  } else {
    // Si no se sube una nueva imagen, actualizar el post sin cambiar la imagen
    post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: post
    });
  }
});

// @desc    Eliminar un post
// @route   DELETE /api/v1/posts/:id
// @access  Private
exports.deletePost = asyncHandler(async (req, res, next) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    return next(
      new ErrorResponse(`Post no encontrado con id ${req.params.id}`, 404)
    );
  }

  // Verificar permisos (si es necesario)
  // if (post.user.toString() !== req.user.id && req.user.role !== 'admin') {
  //   return next(
  //     new ErrorResponse(
  //       `Usuario ${req.user.id} no autorizado para eliminar este post`,
  //       401
  //     )
  //   );
  // }

  // Eliminar la imagen asociada si no es la predeterminada
  if (post.featuredImage && post.featuredImage !== 'post_default.jpg') {
    const fs = require('fs');
    const imagePath = path.join(process.env.FILE_UPLOAD_PATH, 'posts', post.featuredImage);
    
    // Verificar si el archivo existe antes de intentar eliminarlo
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
      console.log(`Imagen eliminada: ${post.featuredImage}`);
    }
  }

  await post.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// Asegúrate de tener un modelo Post definido en backend/src/models/Post.js
// Y si usas advancedResults, asegúrate de que el middleware esté configurado correctamente.