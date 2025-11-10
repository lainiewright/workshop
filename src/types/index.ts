export interface HelloWorldApp {
  id: string;
  name: string;
  description: string;
  price: number;
  language: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  image: string;
  demoCode: string;
  features: string[];
  downloads: number;
  rating: number;
}

export interface CartItem {
  app: HelloWorldApp;
  quantity: number;
}

export interface ShoppingCart {
  items: CartItem[];
  total: number;
}