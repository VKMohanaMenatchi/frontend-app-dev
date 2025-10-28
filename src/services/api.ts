import axios from 'axios';
import { LoginRequest, RegisterRequest, JwtResponse, BlogPost, Category, Comment } from '../types';

const API_BASE_URL = 'https://backend-app-dev-mmef.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (credentials: LoginRequest) => 
    api.post<JwtResponse>('/auth/signin', credentials),
  
  register: (userData: RegisterRequest) => 
    api.post('/auth/signup', userData),
  
  getProfile: () => 
    api.get('/auth/profile'),
};

// Blog Posts API
export const blogAPI = {
  createPost: (post: Partial<BlogPost>) => 
    api.post<BlogPost>('/posts', post),
  
  updatePost: (id: number, post: Partial<BlogPost>) => 
    api.put<BlogPost>(`/posts/${id}`, post),
  
  publishPost: (id: number) => 
    api.post<BlogPost>(`/posts/${id}/publish`),
  
  deletePost: (id: number) => 
    api.delete(`/posts/${id}`),
  
  getPost: (id: number) => 
    api.get<BlogPost>(`/posts/${id}`),
  
  getPublishedPosts: (page = 0, size = 10) => 
    api.get(`/posts/public?page=${page}&size=${size}`),
  
  getMyPosts: (page = 0, size = 10) => 
    api.get(`/posts/my-posts?page=${page}&size=${size}`),
  
  searchPosts: (keyword: string, page = 0, size = 10) => 
    api.get(`/posts/search?keyword=${keyword}&page=${page}&size=${size}`),
  
  getTrendingPosts: () => 
    api.get<BlogPost[]>('/posts/trending'),
};

// Categories API
export const categoryAPI = {
  getCategories: () => 
    api.get<Category[]>('/categories'),
  
  createCategory: (category: Partial<Category>) => 
    api.post<Category>('/categories', category),
  
  updateCategory: (id: number, category: Partial<Category>) => 
    api.put<Category>(`/categories/${id}`, category),
  
  deleteCategory: (id: number) => 
    api.delete(`/categories/${id}`),
};

// Comments API
export const commentAPI = {
  createComment: (postId: number, comment: Partial<Comment>) => 
    api.post<Comment>(`/comments/posts/${postId}`, comment),
  
  updateComment: (id: number, comment: Partial<Comment>) => 
    api.put<Comment>(`/comments/${id}`, comment),
  
  deleteComment: (id: number) => 
    api.delete(`/comments/${id}`),
  
  getCommentsByPost: (postId: number) => 
    api.get<Comment[]>(`/comments/posts/${postId}`),
  
  likeComment: (id: number) => 
    api.post<Comment>(`/comments/${id}/like`),
};


export default api;
