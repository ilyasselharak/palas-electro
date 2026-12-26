import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { internalAction, internalQuery } from "./_generated/server";

/**
 * Sends every new order to the Electro Darna admin (the catalogue link is in electrodarna.ts).
 * Convex env: ELECTRODARNA_ORDERS_URL (full URL), ELECTRODARNA_ORDERS_KEY (this shop's key). Without them nothing is sent.
 */

const MINUTE = 60_000;
/** Wait before each new try: 1 min, 5 min, 30 min, 2 h, 12 h, 24 h. */
const RETRY_DELAYS = [1, 5, 30, 120, 720, 1440].map((m) => m * MINUTE);
const RESEND_SPACING = 200;

/** Request body for Electro Darna. Orders are stored in centimes; Electro Darna expects MAD. */
export function toDarnaOrder(o: Doc<"orders">) {
  const mad = (centimes: number) => centimes / 100;
  return {
    number: o.number,
    createdAt: Math.round(o._creationTime),
    customer: {
      name: o.fullName,
      phone: o.phone,
      city: o.city,
      address: o.address,
      ...(o.email ? { email: o.email } : {}),
      ...(o.customerNote ? { note: o.customerNote } : {}),
    },
    items: o.items.map((i) => ({
      name: i.name,
      ...(i.sku ? { sku: i.sku } : {}),
      quantity: i.quantity,
      unitPrice: mad(i.unitPrice),
      lineTotal: mad(i.lineTotal),
    })),
    subtotal: mad(o.subtotal),
    discount: 0, // this shop has no order discounts: total = subtotal + shippingFee
    deliveryFee: mad(o.shippingFee),
    total: mad(o.total),
    paymentMethod: "cod", // CASH_ON_DELIVERY is the only method in the schema
  };
}

type DarnaOrder = ReturnType<typeof toDarnaOrder>;

export const read = internalQuery({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }): Promise<DarnaOrder | null> => {
    const order = await ctx.db.get(orderId);
    return order ? toDarnaOrder(order) : null;
  },
});

export const send = internalAction({
  args: { orderId: v.id("orders"), attempt: v.optional(v.number()) },
  handler: async (ctx, { orderId, attempt = 0 }): Promise<void> => {
    const url = process.env.ELECTRODARNA_ORDERS_URL;
    const key = process.env.ELECTRODARNA_ORDERS_KEY;
    if (!url || !key) {
      console.log("Electro Darna: ELECTRODARNA_ORDERS_URL / ELECTRODARNA_ORDERS_KEY absent, order not sent");
      return;
    }
    const order = await ctx.runQuery(internal.darnaOrders.read, { orderId });
    if (!order) return;

    let problem: string;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify(order),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) return;
      if (res.status === 400) {
        // The same body would be refused again.
        console.error(`Electro Darna refused order ${order.number}: ${(await res.text()).slice(0, 300)}`);
        return;
      }
      problem = `HTTP ${res.status}`;
    } catch (e) {
      problem = e instanceof Error ? e.name : "network error";
    }

    const delay = RETRY_DELAYS[attempt];
    if (delay === undefined) {
      console.error(`Electro Darna: order ${order.number} not sent after ${attempt + 1} tries (${problem})`);
      return;
    }
    await ctx.scheduler.runAfter(delay, internal.darnaOrders.send, { orderId, attempt: attempt + 1 });
  },
});

export const createdSince = internalQuery({
  args: { since: v.number(), cursor: v.union(v.string(), v.null()) },
  handler: async (ctx, { since, cursor }) => {
    const res = await ctx.db
      .query("orders")
      .withIndex("by_creation_time", (q) => q.gte("_creationTime", since))
      .paginate({ cursor, numItems: 100 });
    return { ids: res.page.map((o) => o._id), cursor: res.continueCursor, isDone: res.isDone };
  },
});

/**
 * Sends again every order created since a time (ms), e.g. orders missed before the keys were set.
 * Safe to repeat: Electro Darna ignores a number it already has.
 *   npx convex run darnaOrders:resend '{"since":1798250000000}'
 */
export const resend = internalAction({
  args: { since: v.number() },
  handler: async (ctx, { since }): Promise<{ scheduled: number }> => {
    let scheduled = 0;
    let cursor: string | null = null;
    for (;;) {
      const page: { ids: Doc<"orders">["_id"][]; cursor: string; isDone: boolean } = await ctx.runQuery(internal.darnaOrders.createdSince, { since, cursor });
      for (const orderId of page.ids) await ctx.scheduler.runAfter(scheduled++ * RESEND_SPACING, internal.darnaOrders.send, { orderId });
      if (page.isDone) return { scheduled };
      cursor = page.cursor;
    }
  },
});
