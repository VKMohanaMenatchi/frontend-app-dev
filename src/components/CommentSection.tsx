import React, { useState } from 'react';
import { Card, Form, Button, Alert, ListGroup, Badge } from 'react-bootstrap';
import { Comment } from '../types';
import { commentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface CommentSectionProps {
  postId: number;
  comments: Comment[];
  onCommentAdded: (comment: Comment) => void;
  onCommentDeleted: (commentId: number) => void;
}

const CommentSection: React.FC<CommentSectionProps> = ({
  postId,
  comments,
  onCommentAdded,
  onCommentDeleted
}) => {
  const { user, isAuthenticated } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setError('');
    setLoading(true);

    try {
      const response = await commentAPI.createComment(postId, {
        content: newComment.trim()
      });
      onCommentAdded(response.data);
      setNewComment('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await commentAPI.deleteComment(commentId);
        onCommentDeleted(commentId);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to delete comment');
      }
    }
  };

  const handleLikeComment = async (commentId: number) => {
    try {
      await commentAPI.likeComment(commentId);
      // In a real app, you'd update the comment's like count in state
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to like comment');
    }
  };

  return (
    <Card>
      <Card.Header>
        <h4>Comments ({comments.length})</h4>
      </Card.Header>
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}

        {/* Comment Form */}
        {isAuthenticated ? (
          <Form onSubmit={handleSubmitComment} className="mb-4">
            <Form.Group className="mb-3">
              <Form.Label>Add a comment</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts..."
                required
              />
            </Form.Group>
            <Button 
              type="submit" 
              variant="primary"
              disabled={loading || !newComment.trim()}
            >
              {loading ? 'Posting...' : 'Post Comment'}
            </Button>
          </Form>
        ) : (
          <Alert variant="info">
            Please <a href="/login">login</a> to post comments.
          </Alert>
        )}

        {/* Comments List */}
        {comments.length === 0 ? (
          <p className="text-muted">No comments yet. Be the first to comment!</p>
        ) : (
          <ListGroup variant="flush">
            {comments.map((comment) => (
              <ListGroup.Item key={comment.id} className="px-0">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div className="d-flex align-items-center">
                    <div 
                      className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
                      style={{ width: '40px', height: '40px', fontSize: '14px' }}
                    >
                      {comment.author.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h6 className="mb-0">{comment.author.username}</h6>
                      <small className="text-muted">
                        {new Date(comment.createdDate).toLocaleDateString()}
                      </small>
                    </div>
                  </div>
                  
                  {comment.status === 'APPROVED' && (
                    <Badge bg="success">Approved</Badge>
                  )}
                </div>

                <p className="mb-2" style={{ whiteSpace: 'pre-wrap' }}>
                  {comment.content}
                </p>

                <div className="d-flex align-items-center gap-3">
                  <Button
                    variant="link"
                    size="sm"
                    className="p-0 text-muted"
                    onClick={() => handleLikeComment(comment.id)}
                  >
                    👍 {comment.likesCount}
                  </Button>

                  {isAuthenticated && (
                    user?.id === comment.author.id || 
                    user?.role === 'ADMIN' || 
                    user?.role === 'MODERATOR'
                  ) && (
                    <Button
                      variant="link"
                      size="sm"
                      className="p-0 text-danger"
                      onClick={() => handleDeleteComment(comment.id)}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
      </Card.Body>
    </Card>
  );
};

export default CommentSection;