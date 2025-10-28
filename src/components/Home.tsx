import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Carousel, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { BlogPost } from '../types';
import { blogAPI } from '../services/api';

const Home: React.FC = () => {
  const [featuredPosts, setFeaturedPosts] = useState<BlogPost[]>([]);
  const [recentPosts, setRecentPosts] = useState<BlogPost[]>([]);
  const [trendingPosts, setTrendingPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [recentResponse, trendingResponse] = await Promise.all([
          blogAPI.getPublishedPosts(0, 6),
          blogAPI.getTrendingPosts()
        ]);

        setRecentPosts(recentResponse.data.content || []);
        setTrendingPosts(trendingResponse.data || []);
        setFeaturedPosts(recentResponse.data.content?.slice(0, 3) || []);
      } catch (err) {
        setError('Failed to load posts');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <div>Loading...</div>
      </Container>
    );
  }

  return (
    <Container>
      {/* Hero Section */}
      <div className="hero-section text-center py-5 mb-5" style={{ backgroundColor: '#f8f9fa', borderRadius: '10px' }}>
        <h1 className="display-4 mb-3">Welcome to BlogHub</h1>
        <p className="lead mb-4">Where Stories Come to Life</p>
        <p className="mb-4">Discover amazing stories, share your thoughts, and connect with writers from around the world.</p>
        <Link to="/register">
          <Button variant="primary" size="lg">Start Your Blogging Journey</Button>
        </Link>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Featured Posts Carousel */}
      {featuredPosts.length > 0 && (
        <Row className="mb-5">
          <Col>
            <h2 className="mb-4">Featured Posts</h2>
            <Carousel>
              {featuredPosts.map((post) => (
                <Carousel.Item key={post.id}>
                  <div style={{ height: '400px', backgroundColor: '#e9ecef', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="text-center text-dark">
                      <h3>{post.title}</h3>
                      <p>{post.excerpt || post.content.substring(0, 150)}...</p>
                      <Link to={`/post/${post.id}`}>
                        <Button variant="primary">Read More</Button>
                      </Link>
                    </div>
                  </div>
                </Carousel.Item>
              ))}
            </Carousel>
          </Col>
        </Row>
      )}

      <Row>
        {/* Recent Posts */}
        <Col md={8}>
          <h2 className="mb-4">Recent Posts</h2>
          <Row>
            {recentPosts.map((post) => (
              <Col md={6} key={post.id} className="mb-4">
                <Card className="h-100">
                  <Card.Body>
                    <Card.Title>{post.title}</Card.Title>
                    <Card.Text>
                      {post.excerpt || post.content.substring(0, 100)}...
                    </Card.Text>
                    <Card.Text>
                      <small className="text-muted">
                        By {post.author.username} • {new Date(post.createdDate).toLocaleDateString()}
                      </small>
                    </Card.Text>
                    <Link to={`/post/${post.id}`}>
                      <Button variant="outline-primary">Read More</Button>
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>

        {/* Sidebar */}
        <Col md={4}>
          {/* Trending Posts */}
          {trendingPosts.length > 0 && (
            <div className="mb-4">
              <h4>Trending Posts</h4>
              {trendingPosts.map((post) => (
                <Card key={post.id} className="mb-2">
                  <Card.Body className="py-2">
                    <Card.Title className="h6">
                      <Link to={`/post/${post.id}`} className="text-decoration-none">
                        {post.title}
                      </Link>
                    </Card.Title>
                    <Card.Text>
                      <small className="text-muted">
                        {post.viewCount} views
                      </small>
                    </Card.Text>
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}

          {/* Call to Action */}
          <Card className="bg-primary text-white">
            <Card.Body className="text-center">
              <Card.Title>Join Our Community</Card.Title>
              <Card.Text>
                Start sharing your stories and connect with fellow writers.
              </Card.Text>
              <Link to="/register">
                <Button variant="light">Get Started</Button>
              </Link>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Home;