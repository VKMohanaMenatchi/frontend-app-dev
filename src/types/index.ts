export interface User {
  id: number;
  username: string;
  email: string;
  role: 'ADMIN' | 'BLOGGER' | 'PREMIUM_BLOGGER' | 'MODERATOR' | 'READER' | 'GUEST';
  bio?: string;
  profilePicture?: string;
  createdDate?: string;
}

export interface BlogPost {
  id: number;
  title: string;
  content: string;
  excerpt?: string;
  author: User;
  category: Category;
  tags?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'DELETED';
  publishDate?: string;
  createdDate: string;
  lastModified: string;
  viewCount: number;
  featuredImage?: string;
  comments?: Comment[];
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  slug: string;
  createdDate: string;
}

export interface Comment {
  id: number;
  content: string;
  author: User;
  post: BlogPost;
  parentCommentId?: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DELETED';
  createdDate: string;
  likesCount: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'BLOGGER' | 'PREMIUM_BLOGGER' | 'MODERATOR' | 'READER' | 'GUEST';
  bio?: string;
}

export interface JwtResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  role: User['role'];
}