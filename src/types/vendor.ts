export interface Vendor {
  id: string;
  name: string;
  slug: string;
  logo: string;
  banner?: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  joinDate?: string;
  email?: string;
  phone?: string;
  address?: string;
  description?: string;
}
