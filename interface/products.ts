export interface Product {
  _id: string;
  name: string;
  slug: string;
  images: string[];
  stock: number;
  price: number;
  description: string;
  category: {
    _id: string;
    name: string;
    slug: string;
  };
  isActive: boolean;
}



type Category = {
    _id: string;
    name: string;
    slug: string;
};

