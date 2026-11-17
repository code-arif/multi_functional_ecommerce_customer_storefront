export type BlogFormat = 'standard' | 'gallery' | 'audio' | 'video';

export interface BlogComment {
  id: string;
  author: string;
  avatar?: string;
  date: string;
  content: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  format: BlogFormat;
  featuredImage: string;
  galleryImages?: string[];
  audioEmbedUrl?: string;
  videoEmbedUrl?: string;
  author: {
    name: string;
    role?: string;
    avatar?: string;
    bio?: string;
  };
  publishedAt: string;
  category: string;
  tags: string[];
  commentsCount: number;
  comments: BlogComment[];
  readTime: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  bio: string;
  socials: {
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    instagram?: string;
  };
}
