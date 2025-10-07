import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';
import type { Product, Donation } from '../types/Product';

export class ProductService {
  private productsCollection = collection(db, 'products');
  private donationsCollection = collection(db, 'donations');

  // Staff CRUD operations
  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const docRef = await addDoc(this.productsCollection, {
      ...productData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<void> {
    const docRef = doc(this.productsCollection, id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  }

  async deleteProduct(id: string): Promise<void> {
    const docRef = doc(this.productsCollection, id);
    await deleteDoc(docRef);
  }

  async getProducts(): Promise<Product[]> {
    const querySnapshot = await getDocs(query(this.productsCollection, orderBy('createdAt', 'desc')));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      discountDate: doc.data().discountDate?.toDate(),
      discountExpiry: doc.data().discountExpiry?.toDate()
    } as Product));
  }

  // Staff: Apply discount (7 days)
  async applyDiscount(productId: string, discountPercentage: number): Promise<void> {
    const discountDate = new Date();
    const discountExpiry = new Date();
    discountExpiry.setDate(discountDate.getDate() + 7);
    
    const originalPrice = await this.getProductPrice(productId);
    const discountedPrice = originalPrice * (1 - discountPercentage / 100);

    await this.updateProduct(productId, {
      isDiscounted: true,
      discountPercentage,
      discountDate,
      discountExpiry,
      currentPrice: discountedPrice,
      status: 'discounted'
    });
  }

  // Customer: Get discounted products only
  async getDiscountedProducts(): Promise<Product[]> {
    const now = new Date();
    const querySnapshot = await getDocs(
      query(
        this.productsCollection,
        where('status', '==', 'discounted'),
        where('discountExpiry', '>', Timestamp.fromDate(now)),
        orderBy('discountExpiry')
      )
    );
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      discountDate: doc.data().discountDate?.toDate(),
      discountExpiry: doc.data().discountExpiry?.toDate()
    } as Product));
  }

  // Staff: Convert expired discounted products to donations
  async convertToDonable(): Promise<void> {
    const now = new Date();
    const querySnapshot = await getDocs(
      query(
        this.productsCollection,
        where('status', '==', 'discounted'),
        where('discountExpiry', '<=', Timestamp.fromDate(now))
      )
    );

    const batch = querySnapshot.docs.map(async (docSnapshot) => {
      await this.updateProduct(docSnapshot.id, {
        status: 'donated'
      });
    });

    await Promise.all(batch);
  }

  // Charity: Get available donations (expired discounted products)
  async getAvailableDonations(): Promise<Product[]> {
    const querySnapshot = await getDocs(
      query(
        this.productsCollection,
        where('status', '==', 'donated'),
        orderBy('discountExpiry')
      )
    );
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      discountDate: doc.data().discountDate?.toDate(),
      discountExpiry: doc.data().discountExpiry?.toDate()
    } as Product));
  }

  // Charity: Request donation
  async requestDonation(productId: string, charityId: string): Promise<string> {
    const docRef = await addDoc(this.donationsCollection, {
      productId,
      charityId,
      donatedAt: serverTimestamp(),
      status: 'pending'
    });
    return docRef.id;
  }

  // Get donations for charity
  async getCharityDonations(charityId: string): Promise<Donation[]> {
    const querySnapshot = await getDocs(
      query(
        this.donationsCollection,
        where('charityId', '==', charityId),
        orderBy('donatedAt', 'desc')
      )
    );
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      donatedAt: doc.data().donatedAt?.toDate() || new Date()
    } as Donation));
  }

  private async getProductPrice(productId: string): Promise<number> {
    const products = await this.getProducts();
    const product = products.find(p => p.id === productId);
    return product?.originalPrice || 0;
  }
}

export const productService = new ProductService();
