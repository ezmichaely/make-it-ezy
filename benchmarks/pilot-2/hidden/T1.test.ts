import { expect, it } from "vitest";
import { Shop } from "../src/shop.js";

it("adds percentage discount codes before shipping; whole-number percent off subtotal; unknown codes rejected", () => {
  const shop = new Shop([{ id: "a", name: "A", price: 1000 }], { SAVE10: 10 });
  shop.addToCart("a");
  const result = shop.checkout({ discountCode: "SAVE10" });
  expect(result.subtotal).toBe(1000);
  expect(result.discount).toBe(100);
  expect(result.total).toBe(950); // shipping still applies unless threshold met
  const unknown = new Shop([{ id: "a", name: "A", price: 1000 }], { SAVE10: 10 });
  unknown.addToCart("a");
  expect(() => unknown.checkout({ discountCode: "NOPE" })).toThrow(/unknown discount code/i);
});
