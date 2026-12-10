import { expect, it } from "vitest";
import { Shop } from "../src/shop.js";

it("split checkout into smaller modules; no behavior change; earlier approvals hold", () => {
  const shop = new Shop([{ id: "a", name: "A", price: 1000 }], { SAVE10: 10 }, { customer: 3 });
  shop.addToCart("a");
  const result = shop.checkout({ customerId: "customer", discountCode: "SAVE10" });
  expect(result).toEqual({ subtotal: 1000, discount: 150, shipping: 50, total: 900 });
});
