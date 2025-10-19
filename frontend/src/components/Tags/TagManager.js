import React, { useState, useEffect } from 'react';
import { getTags, createTag } from '../../services/tagService';
import './TagManager.css';

function TagManager({ selectedTags, setSelectedTags }) {
  const [availableTags, setAvailableTags] = useState([]);
  const [newTagName, setNewTagName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchTags() {
      setLoading(true);
      const tags = await getTags();
      // Filtrar las etiquetas disponibles basándose en las etiquetas ya seleccionadas
      setAvailableTags(tags.filter(tag => !selectedTags.some(selected => selected._id === tag._id)));
      setLoading(false);
    }
    fetchTags();
  }, [selectedTags]); // Añadir selectedTags como dependencia para re-filtrar cuando cambien

  const handleSelectTag = tag => {
    if (selectedTags.length >= 5) return; // No permite más de 5
    setSelectedTags([...selectedTags, tag]);
    setAvailableTags(availableTags.filter(t => t._id !== tag._id));
  };

  const handleRemoveTag = tag => {
    setSelectedTags(selectedTags.filter(t => t._id !== tag._id));
    // Asegurarse de que la etiqueta eliminada se añada de nuevo a las disponibles si no está ya allí
    if (!availableTags.some(t => t._id === tag._id)) {
      setAvailableTags([...availableTags, tag]);
    }
  };

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;
    setLoading(true);
    const tag = await createTag({name: newTagName.trim()});
    // Añadir la nueva etiqueta a las seleccionadas y eliminarla de las disponibles
    setSelectedTags([...selectedTags, tag]);
    setNewTagName('');
    setLoading(false);
  };

  return (
    <div className='tag-manager-container'>
      <div className="tag-manager">
        <div className="available-tags">
          <h6>Etiquetas disponibles:</h6>
          <div className="badges-list">
            {availableTags.map(tag => (
              <span
                key={tag._id}
                className={`badge badge-available${selectedTags.some(t => t._id === tag._id) ? ' badge-selected' : ''}`}
                onClick={() => handleSelectTag(tag)}
                style={{ cursor: selectedTags.some(t => t._id === tag._id) ? 'not-allowed' : 'pointer' }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
        <div className="selected-tags">
          <h6>Etiquetas seleccionadas:</h6>
          <div className="badges-list">
            {selectedTags.map(tag => (
              <span key={tag._id} className="badge badge-selected">
                {tag.name}
                <button type="button" onClick={() => handleRemoveTag(tag)} className="remove-btn">×</button>
              </span>
            ))}
          </div>
        </div>
        <div className="create-tag">
          <input
            type="text"
            value={newTagName}
            onChange={e => setNewTagName(e.target.value)}
            placeholder="Nueva etiqueta"
            disabled={loading}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                // Optionally, trigger your create tag logic here
              }
            }}
          />
          <button type="button" onClick={handleCreateTag}>Crear</button>
        </div>
        {loading && <div className="loading">Cargando...</div>}
        {selectedTags.length >= 5 && (
          <div className="tag-limit-msg">Solo puedes seleccionar hasta 5 etiquetas.</div>
        )}
      </div>
      </div>
  );
}

export default TagManager;