import React, { useState, useEffect } from 'react';
import { Form, Badge, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { getCategories } from '../../services/postService'; // Asumiendo que getCategories está en postService
import './CategoriesManager.css';

const CategoriesManager = ({ selectedCategories, setSelectedCategories }) => {
  const [availableCategories, setAvailableCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchCategories() {
      setLoading(true);
      const categories = await getCategories();
      // Filtrar las etiquetas disponibles basándose en las etiquetas ya seleccionadas
      setAvailableCategories(categories.filter(cat => !selectedCategories.some(selected => selected._id === cat._id)));
      setLoading(false);
    }
    fetchCategories();
  }, [selectedCategories]); // Añadir selectedTags como dependencia para re-filtrar cuando cambien

  const handleSelectCategory = cat => {
    setSelectedCategories([...selectedCategories, cat]);
    setAvailableCategories(availableCategories.filter(c => c._id !== cat._id));
  };

  const handleRemoveCategory = cat => {
    setSelectedCategories(selectedCategories.filter(c => c._id !== cat._id));
    // Asegurarse de que la etiqueta eliminada se añada de nuevo a las disponibles si no está ya allí
    if (!availableCategories.some(c => c._id === cat._id)) {
      setAvailableCategories([...availableCategories, cat]);
    }
  };

  return (
    <Form.Group className="mb-3">
      <div className="categories-manager-container">
        <div className="available-categories-section mb-3">
          <h6>Categorías Disponibles:</h6>
          {availableCategories.length === 0 ? (
            <p>No hay categorías disponibles.</p>
          ) : (
            <div className="d-flex flex-wrap">

              {availableCategories.map(cat => (
                <Badge
                  key={cat._id}
                  bg='info'
                  className="me-2 mb-2 category-available-badge"
                  onClick={() => handleSelectCategory(cat)}
                  style={{ cursor: selectedCategories.some(c => c._id === cat._id) ? 'not-allowed' : 'pointer' }}
                >
                  {cat.name}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <div className="selected-categories-section mb-3">
          <h6>Categorías Seleccionadas:</h6>
          {selectedCategories.length === 0 ? (
            <p>Ninguna categoría seleccionada.</p>
          ) : (
            <div className="d-flex flex-wrap">
              {selectedCategories.map(cat => (
              <Badge 
                key={cat._id} 
                bg='info'
                className="me-2 mb-2 category-selected-badge"
              >
                {cat.name}
                <button type="button" onClick={() => handleRemoveCategory(cat)} className="remove-btn">×</button>
              </Badge>
            ))}
            </div>
          )}
        </div>
      </div>
    </Form.Group>
  );
};

export default CategoriesManager;