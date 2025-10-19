import React from 'react';
import { Modal, Button } from 'react-bootstrap';

const TermsAndConditions = ({ show, handleClose }) => {
  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Términos y Condiciones</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>Estos son los términos y condiciones de ejemplo.</p>
        <p>Por favor, reemplaza este texto con tus términos y condiciones reales.</p>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
        <p>Sección 1: Introducción</p>
        <p>Sección 2: Uso del Servicio</p>
        <p>Sección 3: Privacidad</p>
        <p>Sección 4: Limitación de Responsabilidad</p>
        <p>Sección 5: Ley Aplicable</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default TermsAndConditions;