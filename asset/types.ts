export type CategoryId =
  | 'all'
  | 'medicine'
  | 'supplement'
  | 'vitamin'
  | 'booster'
  | 'hygiene'
  | 'equipment';

export type PageId =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'about';

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  brand: string;
  manufacturer: string;
  packSize: string;
  registrationCode: string;
  category: Exclude<CategoryId, 'all'>;
  available: boolean;
  featured: boolean;
  popularity: number;
  newestOrder: number;
  image: string;
  imageAlt: string;
  summary: string;
  description: string;
  ingredients: string[];
  complianceNote: string;
  requiresComplianceBadge: boolean;
}

export interface CategoryItem {
  id: Exclude<CategoryId, 'all'>;
  title: string;
  icon: string;
  tone: 'primary' | 'accent';
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface InquirySubmission {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  items: Array<{
    productId: string;
    name: string;
    brand: string;
    quantity: number;
  }>;
  createdAt: string;
}
