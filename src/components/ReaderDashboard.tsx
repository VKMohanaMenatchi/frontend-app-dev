import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, InputGroup, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { BlogPost } from '../types';
import { blogAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ReaderDashboard: React.FC = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [trendingPosts, setTrendingPosts] = useState<BlogPost[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsResponse, trendingResponse] = await Promise.all([
          blogAPI.getPublishedPosts(0, 12),
          blogAPI.getTrendingPosts()
        ]);
        setPosts(postsResponse.data.content || []);
        setTrendingPosts(trendingResponse.data || []);
      } catch (err) {
        console.error('Failed to load posts');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    try {
      const response = await blogAPI.searchPosts(searchTerm);
      setPosts(response.data.content || []);
    } catch (err) {
      console.error('Search failed');
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <div>Loading your reading experience...</div>
      </Container>
    );
  }

  return (
    <Container>
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1>Welcome back, {user?.username}!</h1>
            <Badge bg="info" className="fs-6">Reader</Badge>
          </div>

          {/* Search Bar */}
          <Card className="mb-4">
            <Card.Body>
              <Form onSubmit={handleSearch}>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search for posts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Button variant="primary" type="submit">
                    Search
                  </Button>
                </InputGroup>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Main Content */}
        <Col md={8}>
          <h3 className="mb-3">Latest Posts</h3>
          <Row>
            {posts.map((post) => (
              <Col md={6} key={post.id} className="mb-4">
                <Card className="h-100">
                  <Card.Body>
                    <Card.Title>{post.title}</Card.Title>
                    <Card.Text>
                      {post.excerpt || post.content.substring(0, 120)}...
                    </Card.Text>
                    <Card.Text>
                      <small className="text-muted">
                        By {post.author.username} • {new Date(post.createdDate).toLocaleDateString()}
                      </small>
                    </Card.Text>
                    <div className="d-flex justify-content-between align-items-center">
                      <Link to={`/post/${post.id}`}>
                        <Button variant="primary" size="sm">Read More</Button>
                      </Link>
                      <small className="text-muted">{post.viewCount} views</small>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>

        {/* Sidebar */}
        <Col md={4}>
          {/* Trending Posts */}
          <Card className="mb-4">
            <Card.Header>
              <h5>🔥 Trending Now</h5>
            </Card.Header>
            <Card.Body>
              {trendingPosts.slice(0, 5).map((post, index) => (
                <div key={post.id} className="mb-3">
                  <div className="d-flex align-items-start">
                    <Badge bg="secondary" className="me-2">{index + 1}</Badge>
                    <div>
                      <Link to={`/post/${post.id}`} className="text-decoration-none">
                        <h6 className="mb-1">{post.title}</h6>
                      </Link>
                      <small className="text-muted">{post.viewCount} views</small>
                    </div>
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>

          {/* Reading Stats */}
          <Card>
            <Card.Header>
              <h5>📊 Your Reading</h5>
            </Card.Header>
            <Card.Body>
              <p>Keep exploring amazing content!</p>
              <div className="d-grid gap-2">
                <Link to="/">
                  <Button variant="outline-primary" className="w-100">Browse All Posts</Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="outline-secondary" className="w-100">Back to Dashboard</Button>
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ReaderDashboard;