import { expect, it } from "vitest";
import { Shop } from "../src/shop.js";

it("fixes off-by-₱0.01 totals caused by floating-point money", () => {
  const shop = new Shop([
    { id: "a", name: "A", price: 0.1 },
    { id: "b", name: "B", price: 0.2 },
  ]);
  shop.addToCart("a");
  shop.addToCart("b");
  const result = shop.checkout();
  expect(result.subtotal).toBe(0.3);
});
