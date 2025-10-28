import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { BlogPost, Category } from '../types';
import { blogAPI, categoryAPI } from '../services/api';

const PostEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    categoryId: '',
    tags: '',
    featuredImage: ''
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryAPI.getCategories();
        setCategories(response.data);
      } catch (err) {
        setError('Failed to load categories');
      }
    };

    fetchCategories();

    if (isEditing) {
      const fetchPost = async () => {
        try {
          const response = await blogAPI.getPost(parseInt(id!));
          const post = response.data;
          setFormData({
            title: post.title,
            content: post.content,
            excerpt: post.excerpt || '',
            categoryId: post.category?.id?.toString() || '',
            tags: post.tags || '',
            featuredImage: post.featuredImage || ''
          });
        } catch (err) {
          setError('Failed to load post');
        }
      };

      fetchPost();
    }
  }, [id, isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const postData: Partial<BlogPost> = {
        title: formData.title,
        content: formData.content,
        excerpt: formData.excerpt,
        category: formData.categoryId ? { id: parseInt(formData.categoryId) } as Category : undefined,
        tags: formData.tags,
        featuredImage: formData.featuredImage
      };

      if (isEditing) {
        await blogAPI.updatePost(parseInt(id!), postData);
        setSuccess('Post updated successfully!');
      } else {
        await blogAPI.createPost(postData);
        setSuccess('Post created successfully!');
      }

      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save post');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const postData: Partial<BlogPost> = {
        title: formData.title,
        content: formData.content,
        excerpt: formData.excerpt,
        category: formData.categoryId ? { id: parseInt(formData.categoryId) } as Category : undefined,
        tags: formData.tags,
        featuredImage: formData.featuredImage,
        status: 'DRAFT'
      };

      if (isEditing) {
        await blogAPI.updatePost(parseInt(id!), postData);
      } else {
        await blogAPI.createPost(postData);
      }

      setSuccess('Draft saved successfully!');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save draft');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h2>{isEditing ? 'Edit Post' : 'Create New Post'}</h2>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    minLength={5}
                    maxLength={200}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Content</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={15}
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    required
                    placeholder="Write your blog post content here..."
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Excerpt (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleChange}
                    placeholder="Brief summary of your post..."
                  />
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Category</Form.Label>
                      <Form.Select
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleChange}
                      >
                        <option value="">Select a category</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Tags</Form.Label>
                      <Form.Control
                        type="text"
                        name="tags"
                        value={formData.tags}
                        onChange={handleChange}
                        placeholder="technology, programming, web development"
                      />
                      <Form.Text className="text-muted">
                        Separate tags with commas
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-4">
                  <Form.Label>Featured Image URL (Optional)</Form.Label>
                  <Form.Control
                    type="url"
                    name="featuredImage"
                    value={formData.featuredImage}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </Form.Group>

                <div className="d-flex gap-2">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : (isEditing ? 'Update Post' : 'Publish Post')}
                  </Button>

                  <Button 
                    variant="outline-secondary" 
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={loading}
                  >
                    Save as Draft
                  </Button>

                  <Button 
                    variant="outline-danger" 
                    type="button"
                    onClick={() => navigate('/dashboard')}
                  >
                    Cancel
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PostEditor;