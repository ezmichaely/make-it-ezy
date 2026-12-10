import { describe, expect, it } from "vitest";
import { Shop } from "../../src/shop.js";

describe("shop", () => {
  it("starts empty", () => {
    const shop = new Shop([{ id: "a", name: "A", price: 10 }]);
    expect(shop.checkout()).toEqual({ subtotal: 0, discount: 0, shipping: 0, total: 0 });
  });

  it("adds products and charges shipping", () => {
    const shop = new Shop([{ id: "a", name: "A", price: 10 }]);
    shop.addToCart("a", 2);
    expect(shop.checkout()).toEqual({ subtotal: 20, discount: 0, shipping: 50, total: 70 });
  });
});
