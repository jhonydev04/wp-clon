import React, { useState, useEffect } from 'react';
import { createTag, deleteTag, getTags, updateTag} from '../../services/tagService';
import './TagsList.css';
import { Card, Form, InputGroup, Button, Table, Row, Col } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTags, faPlus, faEdit, faTrash, faSearch } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';
import TagsForm from './TagsForm';
import { useTable, useGlobalFilter, useSortBy } from 'react-table'; // Importar hooks de react-table

const TagsList = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [currentTag, setCurrentTag] = useState(null);

  const { token } = useAuth();

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      setLoading(true);
      const data = await getTags();
      setTags(data);
    } catch (err) {
      setError('Error al cargar las etiquetas.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClick = () => {
    setCurrentTag(null);
    setShowForm(true);
  };

  const handleEditClick = (tag) => {
    setCurrentTag(tag);
    setShowForm(true);
  };

  const handleDeleteClick = async (id) => {
    Swal.fire({
      title: '¿Estás seguro?',
      text: "¡No podrás revertir esto!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminarlo!',
      cancelButtonText: 'Cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          if (!token) {
            setError('No autenticado. Por favor, inicia sesión.');
            return;
          }
          await deleteTag(id, token);
          fetchTags();
          Swal.fire(
            '¡Eliminado!',
            'La etiqueta ha sido eliminada.',
            'success'
          );
        } catch (err) {
          setError('Error al eliminar la etiqueta.');
          console.error(err);
          Swal.fire(
            'Error',
            'Hubo un problema al eliminar la etiqueta.',
            'error'
          );
        }
      }
    });
  };

  // Definir las columnas para react-table
  const columns = React.useMemo(
    () => [
      {
        Header: 'Nombre',
        accessor: 'name', // accessor es el nombre de la propiedad en tus datos
      },
      {
        Header: 'Slug',
        accessor: 'slug',
      },
      {
        Header: 'Acciones',
        id: 'actions', // Usar un ID si no hay un accessor directo
        Cell: ({ row }) => (
          <>
            <Button
              variant="outline-primary"
              size="sm"
              className="me-2"
              onClick={() => handleEditClick(row.original)}
            >
              <FontAwesomeIcon icon={faEdit} />
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => handleDeleteClick(row.original._id)}
            >
              <FontAwesomeIcon icon={faTrash} />
            </Button>
          </>
        ),
      },
    ],
    []
  );

  // Usar el hook useTable
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    rows,
    prepareRow,
    setGlobalFilter,
    state: { globalFilter },
  } = useTable({ columns, data: tags }, useGlobalFilter, useSortBy);

  if (loading) return <p>Cargando etiquetas...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <Card className="tags-management-card">
      <Card.Header className="d-flex justify-content-between align-items-center">
        <h2 className="mb-0">
          <FontAwesomeIcon icon={faTags} className="me-2" />
          Gestión de Etiquetas
        </h2>
        <Button variant="success" onClick={handleCreateClick}>
          <FontAwesomeIcon icon={faPlus} className="me-2" />
          Nueva Etiqueta
        </Button>
      </Card.Header>
      <Card.Body>
        <InputGroup className="mb-3">
          <InputGroup.Text>
            <FontAwesomeIcon icon={faSearch} />
          </InputGroup.Text>
          <Form.Control
            placeholder="Buscar etiquetas por nombre..."
            value={globalFilter || ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
          />
        </InputGroup>

        <TagsForm
          show={showForm}
          onHide={() => setShowForm(false)}
          currentTag={currentTag}
          onTagSaved={fetchTags}
        />

        <div className="table-responsive">
          <Table striped hover className="tags-table" {...getTableProps()}>
            <thead>
              {headerGroups.map(headerGroup => (
                <tr {...headerGroup.getHeaderGroupProps()}>
                  {headerGroup.headers.map(column => (
                    <th {...column.getHeaderProps(column.getSortByToggleProps())}>
                      {column.render('Header')}
                      <span>
                        {column.isSorted
                          ? column.isSortedDesc
                            ? ' 🔽'
                            : ' 🔼'
                          : ''}
                      </span>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody {...getTableBodyProps()}>
              {rows.length > 0 ? (
                rows.map(row => {
                  prepareRow(row);
                  return (
                    <tr {...row.getRowProps()}>
                      {row.cells.map(cell => (
                        <td {...cell.getCellProps()}>{cell.render('Cell')}</td>
                      ))}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={columns.length} className="text-center">No se encontraron etiquetas.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Card.Body>
    </Card>
  );
};

export default TagsList;