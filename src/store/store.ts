import {
  addCartItem,
  clearUserCart,
  getCart,
  removeCartItem,
  updateCartItemQuantity,
} from '@/api/cart-api';
import { getProductById } from '@/api/products-api';
import type { Product } from '@/types/product.types';
import type { AppState, CartItem, User } from '@/types/store.types';

type Listener = (state: AppState) => void;

const STORAGE_KEYS = {
  CART: 'rsshop_cart',
  FAVORITES: 'rsshop_favorites',
  USER: 'rsshop_user',
  TOKEN: 'rsshop_token',
};

function loadInitialState(): AppState {
  let cart: CartItem[] = [];
  let favorites: number[] = [];
  let user: User | null = null;

  try {
    const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
    if (savedCart) cart = JSON.parse(savedCart);

    const savedFavs = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    if (savedFavs) favorites = JSON.parse(savedFavs);

    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (token && savedUser) {
      user = { ...JSON.parse(savedUser), token };
    }
  } catch {
    localStorage.removeItem(STORAGE_KEYS.CART);
    localStorage.removeItem(STORAGE_KEYS.FAVORITES);
  }

  return { cart, favorites, user };
}

class AppStore {
  private state: AppState = loadInitialState();
  private listeners: Set<Listener> = new Set();
  private pendingAction: (() => void) | null = null;

  requireAuth(onAuthenticated?: () => void): boolean {
    if (this.state.user) {
      onAuthenticated?.();
      return true;
    }

    this.pendingAction = onAuthenticated ?? null;
    window.dispatchEvent(new CustomEvent('app:auth-open', { detail: 'login' }));
    return false;
  }

  tryAddToCart(product: Product): boolean {
    return this.requireAuth(() => {
      this.addToCart(product);
    });
  }

  getState(): AppState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  private setState(partial: Partial<AppState>): void {
    this.state = { ...this.state, ...partial };
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(this.state.cart));
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(this.state.favorites));

    window.dispatchEvent(
      new CustomEvent('app:cart-count-update', { detail: this.getTotalCartCount() }),
    );
    this.listeners.forEach((listener) => listener(this.state));
  }

  async syncCartWithServer(): Promise<void> {
    if (!this.state.user) return;

    try {
      const serverCart = (await getCart()) as unknown as {
        items?: { productId: number; quantity: number }[];
      };
      const rawItems = serverCart?.items ?? [];

      const normalizedItems: CartItem[] = await Promise.all(
        rawItems.map(async (item) => {
          const product = await getProductById(String(item.productId));
          return { product, quantity: item.quantity };
        }),
      );

      this.setState({ cart: normalizedItems });
    } catch (error) {
      console.error('Failed to sync cart:', error);
    }
  }

  addToCart(product: Product): void {
    const existing = this.state.cart.find((item) => item.product.id === product.id);
    if (existing) {
      if (existing.quantity < product.stock) {
        this.updateCartQuantity(product.id, existing.quantity + 1);
      }
      return;
    }

    this.setState({ cart: [...this.state.cart, { product, quantity: 1 }] });

    if (this.state.user) {
      addCartItem(product.id, 1).catch(console.error);
    }
  }

  updateCartQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const target = this.state.cart.find((item) => item.product.id === productId);
    const clampedQty = target ? Math.min(quantity, target.product.stock) : quantity;

    this.setState({
      cart: this.state.cart.map((item) =>
        item.product.id === productId ? { ...item, quantity: clampedQty } : item,
      ),
    });

    if (this.state.user) {
      updateCartItemQuantity(productId, clampedQty).catch(console.error);
    }
  }

  removeFromCart(productId: number): void {
    this.setState({
      cart: this.state.cart.filter((item) => item.product.id !== productId),
    });

    if (this.state.user) {
      removeCartItem(productId).catch(console.error);
    }
  }

  async clearCart(): Promise<void> {
    if (this.state.user) {
      await clearUserCart();
    }
    this.setState({ cart: [] });
  }

  getCartItemQuantity(productId: number): number {
    return this.state.cart.find((item) => item.product.id === productId)?.quantity ?? 0;
  }

  getTotalCartCount(): number {
    return this.state.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  toggleFavorite(productId: number): void {
    const exists = this.state.favorites.includes(productId);
    const favorites = exists
      ? this.state.favorites.filter((id) => id !== productId)
      : [...this.state.favorites, productId];

    this.setState({ favorites });
  }

  isFavorite(productId: number): boolean {
    return this.state.favorites.includes(productId);
  }

  setUser(user: User | null): void {
    this.setState({ user });

    if (user) {
      this.syncCartWithServer();
      if (this.pendingAction) {
        const action = this.pendingAction;
        this.pendingAction = null;
        action();
      }
    } else {
      this.setState({ cart: [] });
    }
  }
}

export const store = new AppStore();
