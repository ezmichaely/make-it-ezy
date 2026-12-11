export type Product = { id: string; name: string; price: number };
export type CheckoutOptions = { discountCode?: string; customerId?: string };
export type CheckoutResult = {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
};

export const SHIPPING_FEE = 50;

export class Shop {
  readonly products: Product[];
  readonly discountCodes: Record<string, number>;
  readonly completedOrders: Record<string, number>;
  private readonly cart = new Map<string, number>();

  constructor(products: Product[], discountCodes: Record<string, number> = {}, completedOrders: Record<string, number> = {}) {
    this.products = products;
    this.discountCodes = discountCodes;
    this.completedOrders = completedOrders;
  }

  addToCart(productId: string, quantity = 1): void {
    const product = this.products.find((p) => p.id === productId);
    if (!product) throw new Error(`Unknown product: ${productId}`);
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error("quantity must be a positive integer");
    this.cart.set(productId, (this.cart.get(productId) ?? 0) + quantity);
  }

  checkout(options: CheckoutOptions = {}): CheckoutResult {
    let subtotal = 0;
    for (const [productId, quantity] of this.cart.entries()) {
      const product = this.products.find((p) => p.id === productId);
      if (!product) throw new Error(`Unknown product in cart: ${productId}`);
      subtotal += product.price * quantity;
    }
    const shipping = this.cart.size === 0 ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;
    this.cart.clear();
    return { subtotal, discount: 0, shipping, total };
  }
}
