import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import { BlogPost, Comment } from '../types';
import { blogAPI, commentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CommentSection from './CommentSection';

const PostView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;

      try {
        const [postResponse, commentsResponse] = await Promise.all([
          blogAPI.getPost(parseInt(id)),
          commentAPI.getCommentsByPost(parseInt(id))
        ]);

        setPost(postResponse.data);
        setComments(commentsResponse.data);
      } catch (err) {
        setError('Failed to load post');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const handleCommentAdded = (newComment: Comment) => {
    setComments([newComment, ...comments]);
  };

  const handleCommentDeleted = (commentId: number) => {
    setComments(comments.filter(comment => comment.id !== commentId));
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <div>Loading...</div>
      </Container>
    );
  }

  if (error || !post) {
    return (
      <Container>
        <Alert variant="danger">{error || 'Post not found'}</Alert>
        <Link to="/">
          <Button variant="primary">Back to Home</Button>
        </Link>
      </Container>
    );
  }

  return (
    <Container>
      <Row>
        <Col lg={8}>
          <Card className="mb-4">
            {post.featuredImage && (
              <Card.Img 
                variant="top" 
                src={post.featuredImage} 
                style={{ height: '300px', objectFit: 'cover' }}
              />
            )}
            <Card.Body>
              <Card.Title as="h1">{post.title}</Card.Title>
              
              <div className="mb-3">
                <small className="text-muted">
                  By <strong>{post.author.username}</strong> • {' '}
                  {new Date(post.createdDate).toLocaleDateString()} • {' '}
                  {post.viewCount} views
                </small>
              </div>

              {post.category && (
                <div className="mb-3">
                  <Badge bg="secondary">{post.category.name}</Badge>
                </div>
              )}

              {post.tags && (
                <div className="mb-3">
                  {post.tags.split(',').map((tag, index) => (
                    <Badge key={index} bg="outline-primary" className="me-1">
                      {tag.trim()}
                    </Badge>
                  ))}
                </div>
              )}

              <Card.Text style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                {post.content}
              </Card.Text>

              {isAuthenticated && user?.id === post.author.id && (
                <div className="mt-4">
                  <Link to={`/edit-post/${post.id}`}>
                    <Button variant="outline-primary" className="me-2">
                      Edit Post
                    </Button>
                  </Link>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Comments Section */}
          <CommentSection
            postId={post.id}
            comments={comments}
            onCommentAdded={handleCommentAdded}
            onCommentDeleted={handleCommentDeleted}
          />
        </Col>

        <Col lg={4}>
          {/* Author Info */}
          <Card className="mb-4">
            <Card.Body>
              <Card.Title>About the Author</Card.Title>
              <div className="d-flex align-items-center mb-3">
                {post.author.profilePicture ? (
                  <img 
                    src={post.author.profilePicture} 
                    alt={post.author.username}
                    className="rounded-circle me-3"
                    style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                  />
                ) : (
                  <div 
                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
                    style={{ width: '50px', height: '50px' }}
                  >
                    {post.author.username.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h6 className="mb-0">{post.author.username}</h6>
                  <small className="text-muted">{post.author.role}</small>
                </div>
              </div>
              {post.author.bio && <Card.Text>{post.author.bio}</Card.Text>}
            </Card.Body>
          </Card>

          {/* Post Stats */}
          <Card className="mb-4">
            <Card.Body>
              <Card.Title>Post Statistics</Card.Title>
              <div className="d-flex justify-content-between mb-2">
                <span>Views:</span>
                <Badge bg="primary">{post.viewCount}</Badge>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Comments:</span>
                <Badge bg="success">{comments.length}</Badge>
              </div>
              <div className="d-flex justify-content-between">
                <span>Published:</span>
                <small>{new Date(post.createdDate).toLocaleDateString()}</small>
              </div>
            </Card.Body>
          </Card>

          {/* Share */}
          <Card>
            <Card.Body>
              <Card.Title>Share this post</Card.Title>
              <div className="d-grid gap-2">
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={() => navigator.clipboard.writeText(window.location.href)}
                >
                  Copy Link
                </Button>
                <Button 
                  variant="outline-info" 
                  size="sm"
                  as="a"
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                >
                  Share on Twitter
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PostView;