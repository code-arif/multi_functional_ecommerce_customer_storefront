export interface SubCategory {
  id: string;
  name: string;
  slug: string;
  items?: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  subCategories?: SubCategory[];
}
