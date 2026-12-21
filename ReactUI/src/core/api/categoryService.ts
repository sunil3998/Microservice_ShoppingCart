import type { Category } from '@/shared/types/contracts';
import { productService } from './productService';

const DEFAULT_CATEGORIES: readonly Category[] = [
  { id: 'electronics', name: 'Electronics', icon: 'bi-laptop', tagline: 'Mobiles, Laptops & Audio' },
  { id: 'fashion', name: 'Fashion', icon: 'bi-bag-heart', tagline: 'Apparel & Footwear' },
  { id: 'home', name: 'Home & Kitchen', icon: 'bi-house-heart', tagline: 'Appliances & Decor' },
  { id: 'appliances', name: 'Appliances', icon: 'bi-tv', tagline: 'Smart TVs & Cooling' },
  { id: 'beauty', name: 'Beauty & Care', icon: 'bi-stars', tagline: 'Skincare & Grooming' },
  { id: 'sports', name: 'Sports & Fitness', icon: 'bi-bicycle', tagline: 'Gear & Activewear' },
];

export const categoryService = {
  async getAll(): Promise<Category[]> {
    try {
      const products = await productService.getAll();
      const dynamicNames = Array.from(
        new Set(products.map((p) => p.categoryName).filter(Boolean)),
      );

      if (dynamicNames.length === 0) {
        return [...DEFAULT_CATEGORIES];
      }

      return dynamicNames.map((name, idx) => {
        const match = DEFAULT_CATEGORIES.find(
          (c) => c.name.toLowerCase() === name.toLowerCase(),
        );
        return (
          match || {
            id: name.toLowerCase().replace(/\s+/g, '-'),
            name,
            icon: DEFAULT_CATEGORIES[idx % DEFAULT_CATEGORIES.length].icon,
            tagline: `Explore ${name}`,
          }
        );
      });
    } catch {
      return [...DEFAULT_CATEGORIES];
    }
  },
};
