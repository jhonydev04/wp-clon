const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const Comment = require('../models/Comment');
const Post = require('../models/Post');

// @desc    Get comments for a specific post
// @route   GET /api/v1/posts/:postId/comments
// @access  Public
exports.getComments = asyncHandler(async (req, res, next) => {
  // Obtener solo comentarios de nivel superior (sin parentComment)
  const comments = await Comment.find({ post: req.params.postId, parentComment: null })
    .populate({
      // Cambiado de 'user' a 'author'
      path: 'author',
      select: 'first_name last_name avatar'
    })
    .populate({
      path: 'replies',
      populate: {
        // Cambiado de 'user' a 'author'
        path: 'author',
        select: 'first_name last_name avatar'
      }
    })
    .sort({ createdAt: -1 }); // Ordenar por fecha de creación descendente

  res.status(200).json({
    success: true,
    count: comments.length,
    data: comments
  });
});

// @desc    Get all comments for a specific user by their ID
// @route   GET /api/v1/comments/user/:userId
// @access  Public (or Private if required)
exports.getUserComments = asyncHandler(async (req, res, next) => {
  const comments = await Comment.find({ author: req.params.userId })
    .populate({
      path: 'author',
      select: 'first_name last_name avatar'
    })
    .populate({
      path: 'post',
      select: '_id title'
    })
    .sort({ createdAt: -1 }); // Ordenar por fecha de creación descendente

  res.status(200).json({
    success: true,
    count: comments.length,
    data: comments
  });
});

// @desc    Add a comment to a post or reply to a comment
// @route   POST /api/v1/posts/:postId/comments
// @access  Private
exports.addComment = asyncHandler(async (req, res, next) => {
  req.body.post = req.params.postId;
  // Asegúrate de que el campo en el body coincida con el esquema si lo envías desde el frontend
  // Si el frontend envía 'user', cámbialo a 'author' aquí o en el frontend
  req.body.author = req.user.id; // Asigna el usuario autenticado al campo 'author'

  const post = await Post.findById(req.params.postId);

  if (!post) {
    return next(
      new ErrorResponse(`No post with the id of ${req.params.postId}`, 404)
    );
  }

  // Si se proporciona parentCommentId en el body, es una respuesta
  if (req.body.parentCommentId) {
    const parentComment = await Comment.findById(req.body.parentCommentId);
    if (!parentComment) {
      return next(
        new ErrorResponse(`No parent comment with the id of ${req.body.parentCommentId}`, 404)
      );
    }
    req.body.parentComment = req.body.parentCommentId;
    delete req.body.parentCommentId; // Eliminar del body para no guardarlo en el modelo
  }

  const comment = await Comment.create(req.body);

  // Poblar el usuario en el comentario recién creado antes de enviarlo en la respuesta
  const populatedComment = await Comment.findById(comment._id).populate({
    // Cambiado de 'user' a 'author'
    path: 'author',
    select: 'first_name last_name avatar'
  });

  res.status(201).json({
    success: true,
    data: populatedComment
  });
});

// @desc    Update comment
// @route   PUT /api/v1/comments/:id
// @access  Private
exports.updateComment = asyncHandler(async (req, res, next) => {
  let comment = await Comment.findById(req.params.id);

  if (!comment) {
    return next(
      new ErrorResponse(`No comment with the id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is comment owner
  // Asegúrate de que la comparación sea con comment.author
  if (comment.author.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'superadmin') {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to update this comment`,
        401
      )
    );
  }

  comment = await Comment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  // Poblar el usuario en el comentario actualizado antes de enviarlo en la respuesta
  const populatedComment = await Comment.findById(comment._id).populate({
    // Cambiado de 'user' a 'author'
    path: 'author',
    select: 'first_name last_name avatar'
  });

  res.status(200).json({
    success: true,
    data: populatedComment
  });
});

// @desc    Delete comment
// @route   DELETE /api/v1/comments/:id
// @access  Private
exports.deleteComment = asyncHandler(async (req, res, next) => {
  const comment = await Comment.findById(req.params.id);

  if (!comment) {
    return next(
      new ErrorResponse(`No comment with the id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is comment owner
  // Asegúrate de que la comparación sea con comment.author
  if (comment.author.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'superadmin') {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to delete this comment`,
        401
      )
    );
  }

  // Usar el método remove() del documento para activar el middleware pre('remove')
  await comment.remove();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get all comments (for admin dashboard)
// @route   GET /api/v1/comments/all
// @access  Private/Admin
exports.getAllComments = asyncHandler(async (req, res, next) => {
  const comments = await Comment.find()
    .populate({
      path: 'author',
      select: 'first_name last_name avatar'
    })
    .populate({
      path: 'post',
      select: '_id title'
    })
    .sort({ createdAt: -1 }); // Ordenar por fecha de creación descendente

  res.status(200).json({
    success: true,
    count: comments.length,
    data: comments
  });
});