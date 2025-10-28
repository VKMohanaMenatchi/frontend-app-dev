import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BlogPost } from '../types';
import { blogAPI } from '../services/api';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPosts = async () => {
      if (user?.role === 'BLOGGER' || user?.role === 'PREMIUM_BLOGGER' || user?.role === 'ADMIN') {
        try {
          const response = await blogAPI.getMyPosts();
          setPosts(response.data.content || []);
        } catch (err) {
          setError('Failed to load posts');
        }
      }
      setLoading(false);
    };

    fetchPosts();
  }, [user]);

  const handleDeletePost = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await blogAPI.deletePost(id);
        setPosts(posts.filter(post => post.id !== id));
      } catch (err) {
        setError('Failed to delete post');
      }
    }
  };

  const handlePublishPost = async (id: number) => {
    try {
      await blogAPI.publishPost(id);
      setPosts(posts.map(post => 
        post.id === id ? { ...post, status: 'PUBLISHED' as const } : post
      ));
    } catch (err) {
      setError('Failed to publish post');
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <div>Loading...</div>
      </Container>
    );
  }

  return (
    <Container>
      <Row>
        <Col>
          <h1 className="mb-4">Dashboard</h1>
          
          {error && <Alert variant="danger">{error}</Alert>}

          {/* Welcome Card */}
          <Card className="mb-4">
            <Card.Body>
              <Card.Title>Welcome back, {user?.username}!</Card.Title>
              <Card.Text>
                Role: <Badge bg="primary">{user?.role}</Badge>
              </Card.Text>
              {user?.bio && <Card.Text>{user.bio}</Card.Text>}
            </Card.Body>
          </Card>

          {/* Quick Actions */}
          <Row className="mb-4">
            {(user?.role === 'BLOGGER' || user?.role === 'PREMIUM_BLOGGER' || user?.role === 'ADMIN') && (
              <Col md={4}>
                <Card className="text-center">
                  <Card.Body>
                    <Card.Title>Create New Post</Card.Title>
                    <Card.Text>Share your thoughts with the world</Card.Text>
                    <Link to="/create-post">
                      <Button variant="primary">Create Post</Button>
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            )}
            
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <Card.Title>Browse Posts</Card.Title>
                  <Card.Text>Discover amazing content</Card.Text>
                  <Link to="/">
                    <Button variant="outline-primary">Browse</Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>

            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <Card.Title>Profile</Card.Title>
                  <Card.Text>Manage your account</Card.Text>
                  <Link to="/profile">
                    <Button variant="outline-primary">View Profile</Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* My Posts (for bloggers) */}
          {(user?.role === 'BLOGGER' || user?.role === 'PREMIUM_BLOGGER' || user?.role === 'ADMIN') && (
            <Card>
              <Card.Header>
                <h4>My Posts</h4>
              </Card.Header>
              <Card.Body>
                {posts.length === 0 ? (
                  <p>You haven't created any posts yet. <Link to="/create-post">Create your first post!</Link></p>
                ) : (
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Views</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {posts.map((post) => (
                        <tr key={post.id}>
                          <td>
                            <Link to={`/post/${post.id}`} className="text-decoration-none">
                              {post.title}
                            </Link>
                          </td>
                          <td>
                            <Badge bg={post.status === 'PUBLISHED' ? 'success' : 'warning'}>
                              {post.status}
                            </Badge>
                          </td>
                          <td>{new Date(post.createdDate).toLocaleDateString()}</td>
                          <td>{post.viewCount}</td>
                          <td>
                            <Link to={`/edit-post/${post.id}`}>
                              <Button variant="outline-primary" size="sm" className="me-2">
                                Edit
                              </Button>
                            </Link>
                            {post.status === 'DRAFT' && (
                              <Button 
                                variant="outline-success" 
                                size="sm" 
                                className="me-2"
                                onClick={() => handlePublishPost(post.id)}
                              >
                                Publish
                              </Button>
                            )}
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleDeletePost(post.id)}
                            >
                              Delete
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          )}

          {/* Reader Dashboard */}
          {user?.role === 'READER' && (
            <Card>
              <Card.Header>
                <h4>Reader Dashboard</h4>
              </Card.Header>
              <Card.Body>
                <p>Welcome to BlogHub! As a reader, you can:</p>
                <ul>
                  <li>Browse and read all published posts</li>
                  <li>Comment on posts and engage with authors</li>
                  <li>Search for posts by keywords</li>
                  <li>Discover trending content</li>
                </ul>
                <Link to="/">
                  <Button variant="primary">Start Reading</Button>
                </Link>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;