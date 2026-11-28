export type Product = {
  id: number;
  title: string;
  price: number;
  discountPercentage: number;
  rating: number;
  brand?: string;
  category: string;
  thumbnail: string;
  stock: number;
  reviews: Review[];
};

export type Review = {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail: string;
};

export type ProductsResponse = {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
};

export type Category = {
  slug: string;
  name: string;
};
