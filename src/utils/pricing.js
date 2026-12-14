// Prices, discounts, coupons, delivery and GST in one place

export const TAX_PERCENT = 5;

// Valid coupon codes and their discount percentage
export const COUPONS = {
  PHARMA20: 20
};

// "₹1,250"
export function formatINR(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

// If a medicine has no originalPrice, show a ~30% higher MRP strike price
export function getOriginalPrice(medicine) {
  return medicine.originalPrice || Math.round(Number(medicine.price || 0) * 1.3);
}

export function getDiscountPercent(medicine) {
  const original = getOriginalPrice(medicine);
  if (!original || original <= medicine.price) return 0;

  return Math.max(
    0,
    Math.round(((original - medicine.price) / original) * 100)
  );
}

// items: [{ price, quantity }]
export function calculateTotals(items, discountPercent = 0) {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const discount = Math.round((subtotal * discountPercent) / 100);
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round((taxable * TAX_PERCENT) / 100);
  const shipping = taxable > 499 || items.length === 0 ? 0 : 49;

  return {
    subtotal,
    discount,
    tax,
    shipping,
    total: taxable + tax + shipping
  };
}

// Orders made at checkout share an orderId. This groups them and
// calculates the totals of one order.
export function groupOrders(orders) {
  const groups = {};

  orders.forEach((order) => {
    const key = order.orderId || order.id;

    if (!groups[key]) {
      groups[key] = { orderId: key, orders: [] };
    }

    groups[key].orders.push(order);
  });

  return Object.values(groups);
}

export function getOrderTotals(group) {
  const first = group.orders[0];
  const active = group.orders.filter((o) => o.status !== "cancelled");

  return calculateTotals(
    active.map((o) => ({ price: o.pricePerUnit, quantity: o.quantity })),
    first.discountPercent || 0
  );
}
