import React from 'react';
import { Badge, Form, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserShield } from '@fortawesome/free-solid-svg-icons';
import './RoleSelector.css';
// import { capitalizeRole, getRoleBadgetVariant, getRoleIcon } from '../../utils/roleUtils';
import RoleBadge from '../common/RoleBadge';

const RoleSelector = ({ roles, selectedRoleId, onChange }) => {
  // Orden personalizado
  const order = ['superadmin', 'admin', 'editor', 'autor', 'subscriptor'];
  const sortedRoles = [
    ...roles.filter(role => order.includes(role.name)).sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name)),
    ...roles.filter(role => !order.includes(role.name))
  ];

  return (
    <div className="role-selector-container">
      <InputGroup className="mb-0">
        <InputGroup.Text>
          <FontAwesomeIcon icon={faUserShield} />
        </InputGroup.Text>
        <div className="form-control role-radio-container">
          {sortedRoles.map(role => (
            <Form.Check
              key={role._id}
              type="radio"
              id={`role-${role._id}`}
              name="role"
              className="role-radio-option"
              checked={selectedRoleId === role._id}
              onChange={() => onChange(role._id)}
              label={
                <RoleBadge role={role.name} />
              }
            />
          ))}
        </div>
      </InputGroup>
      
      {/* Campo oculto para mantener la compatibilidad con el formulario */}
      <Form.Control
        type="hidden"
        name="role"
        value={selectedRoleId || ''}
      />
    </div>
  );
};

export default RoleSelector;