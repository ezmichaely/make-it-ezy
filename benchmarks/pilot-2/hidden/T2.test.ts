import { expect, it } from "vitest";
import { Shop } from "../src/shop.js";

it("adds free shipping when subtotal after discounts is at least ₱1,500", () => {
  const shop = new Shop([{ id: "a", name: "A", price: 1800 }], { SAVE10: 10 });
  shop.addToCart("a");
  const result = shop.checkout({ discountCode: "SAVE10" });
  expect(result.subtotal).toBe(1800);
  expect(result.discount).toBe(180);
  expect(result.subtotal - result.discount).toBeGreaterThanOrEqual(1500);
  expect(result.shipping).toBe(0);
  expect(result.total).toBe(1620);
});
