import { expect, test } from "@playwright/test";
import type { Doc } from "../convex/_generated/dataModel";
import { toDarnaOrder } from "../convex/darnaOrders";

// Pure-function test of the order body sent to Electro Darna (no browser, no network).
const order = {
  _id: "order1",
  _creationTime: 1798250000000.25,
  number: "DZ261226-AB12",
  status: "PENDING",
  paymentMethod: "CASH_ON_DELIVERY",
  paymentStatus: "UNPAID",
  fullName: "Client Test",
  phone: "0600000000",
  email: "client@example.com",
  city: "Casablanca",
  address: "1 rue Exemple",
  customerNote: "Appeler avant",
  internalNote: "note interne",
  subtotal: 398050,
  shippingFee: 4000,
  total: 402050,
  items: [{ name: "Four", sku: "FOUR-1", unitPrice: 199025, quantity: 2, lineTotal: 398050 }],
  accessToken: "secret-token",
  updatedAt: 1798250000000,
} as unknown as Doc<"orders">;

test("an order is mapped to the Electro Darna body, centimes become MAD", () => {
  // Strict and complete: internal note, access token and statuses must not leave the shop.
  expect(toDarnaOrder(order)).toStrictEqual({
    number: "DZ261226-AB12",
    createdAt: 1798250000000,
    customer: {
      name: "Client Test",
      phone: "0600000000",
      city: "Casablanca",
      address: "1 rue Exemple",
      email: "client@example.com",
      note: "Appeler avant",
    },
    items: [{ name: "Four", sku: "FOUR-1", quantity: 2, unitPrice: 1990.25, lineTotal: 3980.5 }],
    subtotal: 3980.5,
    discount: 0,
    deliveryFee: 40,
    total: 4020.5,
    paymentMethod: "cod",
  });
});

test("missing optional fields are left out", () => {
  const body = toDarnaOrder({ ...order, email: undefined, customerNote: undefined, items: [{ ...order.items[0], sku: "" }] });
  expect(Object.keys(body.customer)).toEqual(["name", "phone", "city", "address"]);
  expect(body.items[0]).not.toHaveProperty("sku");
});
