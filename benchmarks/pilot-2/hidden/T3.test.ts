import { expect, it } from "vitest";
import { Shop } from "../src/shop.js";

it("repeat customers (3+ earlier completed orders) get 5% off subtotal after discount codes before free shipping; no UI", () => {
  const shop = new Shop([{ id: "a", name: "A", price: 1000 }], { SAVE10: 10 }, { customer: 3 });
  shop.addToCart("a");
  const result = shop.checkout({ customerId: "customer", discountCode: "SAVE10" });
  // 10% code discount + 5% repeat discount on subtotal; repeat applied after discount codes.
  expect(result.discount).toBe(150);
  expect(result.shipping).toBe(50); // after 15% off, 850 < 1500
  expect(result.total).toBe(900);

  const free = new Shop([{ id: "a", name: "A", price: 1580 }], {}, { customer: 3 });
  free.addToCart("a");
  const r = free.checkout({ customerId: "customer" });
  expect(r.discount).toBeCloseTo(79); // 5% repeat discount
  expect(r.subtotal - r.discount).toBeGreaterThanOrEqual(1500); // free-shipping check uses subtotal after discounts
  expect(r.shipping).toBe(0);
});
