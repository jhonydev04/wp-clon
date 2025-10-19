import React, { useState, useEffect, useRef } from 'react';
import { Form, Button, Row, Col, Alert, Spinner, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSave,
  faTimes,
  faUpload,
  faHeading,
  faTags,
  faFileSignature,
  faFolderOpen,
  faToggleOn,
  faImage
} from '@fortawesome/free-solid-svg-icons';
import { createPost, updatePost, getCategories } from '../../services/postService';
import { getTags } from '../../services/tagService'; // Importar getTags
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';
import ReactQuill from 'react-quill'; // Importar ReactQuill
import 'react-quill/dist/quill.snow.css'; // Importar CSS de ReactQuill
import './PostForm.css';
import TagManager from '../Tags/TagManager';
import CategoriesManager from '../Categories/CategoriesManager'; // Importar CategoriesManager
import InputGroupText from 'react-bootstrap/esm/InputGroupText';

const PostForm = ({ post, mode = 'create', onSave, canPublish = false, isModal = false }) => {
  

  
  const quillRef = useRef(null);
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    categories: [], // Cambiado de category a categories (array)
    tags: [], // Cambiado de tag a tags (array)
    status: 'draft',
    featuredImage: null
  });
  const [categories, setCategories] = useState(post?.categories || []);
  const [tags, setTags] = useState(post?.tags || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  // Remove this duplicate line:
  // const [tags, setTags] = useState([]);

  // Configuración de módulos para React-Quill
  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean'],
      [{ 'color': [] }, { 'background': [] }],
      ['blockquote', 'code-block']
    ],
  };

  const quillFormats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet', 'indent',
    'link', 'image',
    'align', 'color', 'background',
    'blockquote', 'code-block'
  ];

  // Cargar datos iniciales si estamos en modo edición
  useEffect(() => {
    const fetchPostData = async () => {
      if (mode === 'edit' && post) {      
        setFormData({
          title: post.title || '',
          content: post.content || '',
          excerpt: post.excerpt || '',
          // categories: post.categories ? post.categories.map(cat => typeof cat === 'object' ? cat._id : cat) : [],
          // No inicializamos tags aquí, se hará por separado para obtener los objetos completos
          status: post.status || 'draft',
          featuredImage: null,
          previousImage: post.featuredImage
        });

        // Obtener los objetos completos de las categorías si post.categories contiene solo IDs 
        if (post.categories && post.categories.length > 0) {
          // Asumimos que post.categories es un array de IDs o un array de objetos completos
          // Si son IDs, necesitamos buscar los objetos completos
          if (typeof post.categories[0] ==='string') {
            try {
              const allCategories = await getCategories(); // Obtener todas las categorías disponibles
              const selectedCategoryObjects = allCategories.filter(cat => post.categories.includes(cat._id));
              setCategories(selectedCategoryObjects);     
            } catch (error) {
              console.error('Error al cargar los objetos de las categorías:', error);
              setCategories([]); // En caso de error, inicializar vacío
            }
          } else {
            // Si ya son objetos completos, usarlos directamente
            setCategories(post.categories);
          }
        }

        // Obtener los objetos completos de las etiquetas si post.tags contiene solo IDs
        if (post.tags && post.tags.length > 0) {
          // Asumimos que post.tags es un array de IDs o un array de objetos completos
          // Si son IDs, necesitamos buscar los objetos completos
          if (typeof post.tags[0] === 'string') {
            try {
              const allTags = await getTags(); // Obtener todas las etiquetas disponibles
              const selectedTagObjects = allTags.filter(tag => post.tags.includes(tag._id));
              setTags(selectedTagObjects);
            } catch (error) {
              console.error('Error al cargar los objetos de las etiquetas:', error);
              setTags([]); // En caso de error, inicializar vacío
            }
          } else {
            // Si ya son objetos completos, usarlos directamente
            setTags(post.tags);
          }
        } else {
          setTags([]);
        }

        // Corregir la asignación de la imagen
        if (post.featuredImage) {
          if (post.featuredImage.startsWith('http')) {
            setImagePreview(post.featuredImage);
          } else {
            setImagePreview(`${process.env.REACT_APP_API_URL}/posts/${post.featuredImage}`);
          }
        }
      }

      // Cargar categorías
      // fetchCategories();
    };

    fetchPostData();
  }, [mode, post]);

  // Obtener categorías
  // const fetchCategories = async () => {
  //   try {
  //     const response = await getCategories();
  //     // La respuesta ya tiene el formato { success: true, data: [...] }
  //     setCategories(response.data || []);
  //   } catch (error) {
  //     console.error('Error al cargar categorías:', error);
  //   }
  // };

  // Manejar cambios en el formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Manejar el caso especial de categorías múltiples
    if (name === 'categories') {
      // Obtener todas las opciones seleccionadas
      const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
      setFormData(prev => ({
        ...prev,
        categories: selectedOptions
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Manejar cambios en el editor Quill
  const handleQuillChange = (content) => {
    setFormData(prev => ({
      ...prev,
      content: content
    }));
  };

  // Manejar cambios en la imagen
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Verificar el tamaño del archivo (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: 'error',
          title: 'Archivo demasiado grande',
          text: 'La imagen no debe superar los 5MB',
          confirmButtonColor: '#FF7A00'
        });
        return;
      }
      
      // Verificar el tipo de archivo
      if (!file.type.match('image.*')) {
        Swal.fire({
          icon: 'error',
          title: 'Tipo de archivo no válido',
          text: 'Por favor, selecciona una imagen (JPG, PNG, GIF)',
          confirmButtonColor: '#FF7A00'
        });
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        featuredImage: file
      }));


      // Crear preview de la imagen
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Enviar formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validar contenido mínimo
      if (!formData.title.trim()) {
        throw { error: 'El título es obligatorio' };
      }

      // Ajustar validación para ReactQuill
      if (!formData.content.trim() || formData.content === '<p><br></p>') {
        throw { error: 'El contenido de la publicación es obligatorio' };
      }

      // Sanitizar el contenido HTML para evitar problemas
      const sanitizedContent = formData.content
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .trim();

      // Crear FormData para enviar archivos
      const postData = new FormData();
      postData.append('title', formData.title.trim());
      postData.append('content', sanitizedContent);
      postData.append('excerpt', formData.excerpt.trim());
      
      // // Añadir cada categoría seleccionada
      // formData.categories.forEach(categoryId => {
      //   postData.append('categories[]', categoryId);
      // });

      // Añadir los IDs de las categorías seleccionadas
      if (Array.isArray(categories) && categories.length > 0) {
        categories.forEach(category => {
          postData.append('categories[]', category._id);
        });
      }

      // Añadir los IDs de los tags seleccionados
      if (Array.isArray(tags) && tags.length > 0) {
        tags.forEach(tag => {
          postData.append('tags[]', tag._id);
        });
      }

      // Agregar esta línea para depuració
      
      postData.append('status', formData.status);
      
      // Si estamos en modo edición, enviar la imagen anterior para que el backend sepa qué eliminar
      if (mode === 'edit' && formData.previousImage) {
        postData.append('previousImage', formData.previousImage);
      }
      
      // Asegurarse de que la imagen se adjunte correctamente
      if (formData.featuredImage) {
        postData.append('featuredImage', formData.featuredImage);
      }

      // Verificar tamaño del contenido
      if (sanitizedContent.length > 1000000) { // Aproximadamente 1MB
        throw { error: 'El contenido es demasiado grande. Por favor, reduce el tamaño o divide el contenido.' };
      }

      let response;
      if (mode === 'create') {
        response = await createPost(postData);
      } else {
        response = await updatePost(post._id, postData);
      }

      if (response.success) {
        Swal.fire({
          icon: 'success',
          title: mode === 'create' ? 'Publicación creada' : 'Publicación actualizada',
          text: mode === 'create' ? 'La publicación ha sido creada correctamente' : 'La publicación ha sido actualizada correctamente',
          confirmButtonColor: '#28a745'
        });

        if (onSave) {
          onSave(response.data);
        }
      }
    } catch (err) {
      console.error('Error al guardar la publicación:', err);
      setError(err.error || 'Ha ocurrido un error al guardar la publicación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`post-form ${isModal ? 'post-form-in-modal' : ''}`}>
      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit} onKeyDown={e => {
        if (e.key === 'Enter' && e.target.type !== 'textarea' && e.target.type !== 'submit') {
          e.preventDefault();
        }
      }}>
        <Form.Group className="mb-3">
          <InputGroup>
            <InputGroup.Text>
              <FontAwesomeIcon icon={faHeading} />
            </InputGroup.Text>
            <Form.Control
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Título de la publicación"
              required
            />
          </InputGroup>
        </Form.Group>

        <Row>
          <Col md={7}>
            <Form.Group className="mb-3">
              {/* Reemplazar textarea por ReactQuill */}
              <div className="quill-editor-container">
                <ReactQuill
                  ref={quillRef}
                  theme="snow"
                  value={formData.content}
                  onChange={handleQuillChange}
                  modules={quillModules}
                  formats={quillFormats}
                  placeholder="Escribe el contenido de tu publicación aquí..."
                />
              </div>
            </Form.Group>

            <Form.Group className="mb-3 excerpt">
              <InputGroup>
                <InputGroup.Text>
                  <FontAwesomeIcon icon={faFileSignature} />
                </InputGroup.Text>
                <Form.Control
                  as="textarea"
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleChange}
                  placeholder="Breve extracto de la publicación"
                  rows={3}
                />
              </InputGroup>
            </Form.Group>
            <Form.Group className='mb-3'>
              <InputGroup>
                <InputGroupText>
                  <FontAwesomeIcon icon={faTags} />
                </InputGroupText>
                <Form.Floating
                >
                  <div className="form-group">
                    <TagManager selectedTags={tags} setSelectedTags={setTags} />
                  </div>
                </Form.Floating>
              </InputGroup>
            </Form.Group>
          </Col>

          <Col md={5}>
            <Form.Group className="mb-3">
              <InputGroup>
                <InputGroup.Text>
                  <FontAwesomeIcon icon={faToggleOn} />
                </InputGroup.Text>
                <Form.Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={formData.status === 'published' && !canPublish}
                >
                  <option value="draft">Borrador</option>
                  {canPublish && <option value="published">Publicado</option>}
                  <option value="pending">Pendiente de revisión</option>
                </Form.Select>
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-3">
              <InputGroup className="mb-2">
                <InputGroup.Text>
                  <FontAwesomeIcon icon={faImage} />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Imagen destacada"
                  disabled
                  value={formData.featuredImage ? "Imagen seleccionada" : "Sin imagen"}
                />
              </InputGroup>
              <div className="featured-image-container mb-2">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Vista previa"
                    className="img-fluid featured-image-preview"
                  />
                ) : (
                  <div className="featured-image-placeholder">
                    <FontAwesomeIcon icon={faUpload} size="2x" />
                    <p className="mt-2">Selecciona una imagen</p>
                  </div>
                )}
              </div>
              <div className="custom-file-upload">
                <Button variant="outline-secondary" className="w-100">
                  <FontAwesomeIcon icon={faUpload} className="me-2" />
                  Subir imagen
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="file-input-hidden"
                  />
                </Button>
              </div>
            </Form.Group>
            <Form.Group className="mb-3">
              <InputGroup>
                <InputGroupText>
                  <FontAwesomeIcon icon={faFolderOpen} />
                </InputGroupText>
                <Form.Floating>
                  <div className="form-group-categories">
                    <CategoriesManager selectedCategories={categories} setSelectedCategories={setCategories} />
                  </div>
                </Form.Floating>
              </InputGroup>
            </Form.Group>
          </Col>
        </Row>

        <div className="d-flex justify-content-end mt-3 post-form-action">
          <Button
            variant="secondary"
            className="me-2"
            onClick={() => onSave && onSave()}
            disabled={loading}
            type="button"
          >
            <FontAwesomeIcon icon={faTimes} className="me-1" />
            Cancelar
          </Button>

          <Button
            variant="primary"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-1"
                />
                Guardando...
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faSave} className="me-1" />
                Guardar
              </>
            )}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default PostForm;