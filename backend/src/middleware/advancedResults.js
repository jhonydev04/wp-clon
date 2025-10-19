const advancedResults = (model, populate) => async (req, res, next) => {
  let query;

  // Copiar req.query
  const reqQuery = { ...req.query };

  // Campos a excluir (añadimos 'category')
  const removeFields = ['select', 'sort', 'page', 'limit', 'category'];

  // Eliminar campos para que no sean parte de la consulta
  removeFields.forEach(param => delete reqQuery[param]);

  // Crear string de consulta
  let queryStr = JSON.stringify(reqQuery);

  // Crear operadores ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

  // Encontrar recursos
  query = model.find(JSON.parse(queryStr));

  // Filtrar por categorías si se proporciona el parámetro 'category'
  if (req.query.category) {
    // Dividir la cadena de IDs por coma y eliminar espacios en blanco
    const categoryIds = req.query.category.split(',').map(id => id.trim());
    // Añadir la condición para que el campo 'categories' contenga alguno de los IDs proporcionados
    query = query.where('categories').in(categoryIds);
  }

  // Select Fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ');
    query = query.select(fields);
  }

  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  // Paginación
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 25;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;

  // Obtener el filtro actual de la query antes de aplicar skip/limit
  const filter = query.getFilter();
  // Calcular el total de documentos que coinciden con el filtro
  const total = await model.countDocuments(filter);


  query = query.skip(startIndex).limit(limit);

  if (populate) {
    query = query.populate(populate);
  }

  // Ejecutar consulta
  const results = await query;

  // Objeto de paginación
  const pagination = {};

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }

  res.advancedResults = {
    success: true,
    count: results.length,
    pagination,
    data: results
  };

  next();
};

module.exports = advancedResults;