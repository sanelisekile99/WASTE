export interface Product {
  id: string;
  name: string;
  description: string;
  originalPrice: number;
  currentPrice: number;
  isDiscounted: boolean;
  discountPercentage?: number;
  discountDate?: Date;
  discountExpiry?: Date;
  category: string;
  imageUrl?: string;
  staffId: string;
  status: 'active' | 'discounted' | 'donated' | 'sold';
  createdAt: Date;
  updatedAt: Date;
}

export interface Donation {
  id: string;
  productId: string;
  product?: Product;
  charityId: string;
  donatedAt: Date;
  status: 'pending' | 'accepted' | 'collected';
}

export type UserRole = 'staff' | 'customer' | 'charity';
