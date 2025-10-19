import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, InputGroup } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { createTag, updateTag } from '../../services/tagService';
import { useAuth } from '../../contexts/AuthContext';
import './TagsForm.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faSave, faTag, faLink } from '@fortawesome/free-solid-svg-icons';

const TagsForm = ({ show, onHide, currentTag, onTagSaved }) => {
  const [tagName, setTagName] = useState('');
  const [tagSlug, setTagSlug] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    if (currentTag) {
      setTagName(currentTag.name);
      setTagSlug(currentTag.slug);
    } else {
      setTagName('');
      setTagSlug('');
    }
  }, [currentTag, show]);

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!token) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No autenticado. Por favor, inicia sesión.'
        });
        return;
      }

      if (currentTag) {
        await updateTag(currentTag._id, { name: tagName, slug: tagSlug }, token);
        Swal.fire(
          '¡Actualizado!',
          'La etiqueta ha sido actualizada.',
          'success'
        );
      } else {
        await createTag({ name: tagName, slug: tagSlug }, token);
        Swal.fire(
          '¡Creado!',
          'La etiqueta ha sido creada.',
          'success'
        );
      }
      onTagSaved(); // Notificar al componente padre que se guardó la etiqueta
      onHide(); // Cerrar el modal
    } catch (err) {
      console.error('Error al guardar la etiqueta:', err);
      Swal.fire(
        'Error',
        err.response?.data?.error || 'Hubo un problema al guardar la etiqueta.',
        'error'
      );
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="sm">
      <Modal.Header closeButton>
        <Modal.Title>
          {currentTag ? (
            <><FontAwesomeIcon icon={faTag} /> Editar Etiqueta</>
          ) : (
            <><FontAwesomeIcon icon={faTag} /> Crear Nueva Etiqueta</>
          )}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <InputGroup>
              <InputGroup.Text><FontAwesomeIcon icon={faTag} /></InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Nombre de la etiqueta"
                value={tagName}
                onChange={(e) => {
                  setTagName(e.target.value);
                  setTagSlug(generateSlug(e.target.value));
                }}
                required
              />
            </InputGroup>
          </Form.Group>
          <Form.Group className="mb-3">
            <InputGroup>
              <InputGroup.Text><FontAwesomeIcon icon={faLink} /></InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Slug de la etiqueta"
                value={tagSlug}
                onChange={(e) => setTagSlug(e.target.value)}
              />
            </InputGroup>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            <FontAwesomeIcon icon={faTimes} /> Cancelar
          </Button>
          <Button variant="primary" type="submit">
            <FontAwesomeIcon icon={faSave} /> Guardar
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default TagsForm;