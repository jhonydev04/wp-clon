const Tag = require('../models/Tag');
const ErrorResponse = require('../utils/errorResponse');

// Obtener todos los tags
exports.getTags = async (req, res, next) => {
  try {
    const tags = await Tag.find();
    res.status(200).json({ success: true, data: tags });
  } catch (err) {
    next(err);
  }
};

// Crear nuevo tag
exports.createTag = async (req, res, next) => {
  try {
    const tag = await Tag.create(req.body);
    res.status(201).json({ success: true, data: tag });
  } catch (err) {
    next(err);
  }
};

// Buscar tags por nombre
exports.searchTags = async (req, res, next) => {
  try {
    const { name } = req.query;
    const tags = await Tag.find({
      name: { $regex: name, $options: 'i' }
    }).limit(10);
    res.status(200).json({ success: true, data: tags });
  } catch (err) {
    next(err);
  }
};

// Actualizar un tag
exports.updateTag = async (req, res, next) => {
  try {
    const tag = await Tag.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!tag) {
      return next(new ErrorResponse(`No tag found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({ success: true, data: tag });
  } catch (err) {
    next(err);
  }
};

// Eliminar un tag
exports.deleteTag = async (req, res, next) => {
  try {
    const tag = await Tag.findByIdAndDelete(req.params.id);

    if (!tag) {
      return next(new ErrorResponse(`No tag found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};