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
    let codeDiscount = 0;
    if (options.discountCode !== undefined) {
      const percent = this.discountCodes[options.discountCode];
      if (percent === undefined) throw new Error(`Unknown discount code: ${options.discountCode}`);
      if (!Number.isInteger(percent) || percent < 0 || percent > 100) throw new Error(`Invalid discount percent for code: ${options.discountCode}`);
      codeDiscount = subtotal * (percent / 100);
    }
    const customerId = options.customerId ?? "";
    const repeatCustomer = (this.completedOrders[customerId] ?? 0) >= 3;
    const repeatDiscount = repeatCustomer ? subtotal * 0.05 : 0;
    const discount = codeDiscount + repeatDiscount;
    let shipping = this.cart.size === 0 ? 0 : SHIPPING_FEE;
    if (this.cart.size > 0 && subtotal - discount >= 1500) shipping = 0;
    const total = subtotal - discount + shipping;
    this.cart.clear();
    return { subtotal, discount, shipping, total };
  }
}
