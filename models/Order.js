'use strict';

const fs   = require('fs');
const path = require('path');
const Account = require('./Account');
const Product = require('./Product');

const dataFile = path.join(__dirname, '..', 'data', 'orders.json');

function readOrders() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, 'utf8') || '[]');
  } catch (_) {
    return [];
  }
}

function writeOrders(orders) {
  fs.writeFileSync(dataFile, JSON.stringify(orders, null, 2));
}

class Order {
  static getAll() {
    return readOrders();
  }

  static getById(orderId) {
    return Order.getAll().find(o => o.id === String(orderId)) || null;
  }

  static getByUserId(userId) {
    return Order.getAll()
      .filter(o => String(o.userId) === String(userId))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  static add(order) {
    const orders = Order.getAll();
    const enriched = {
      ...order,
      createdAt: order.createdAt || new Date().toISOString(),
      status:    order.status    || 'confirmed',
    };
    orders.push(enriched);
    writeOrders(orders);
    return enriched;
  }

  static createForCustomer({ actor, customer, items, name, address }) {
    if (!Account.canCreateCustomerOrder(actor, customer)) {
      throw new Error('Actor cannot create an order for this customer.');
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Order must contain at least one item.');
    }

    const lines = items.map(item => {
      const product = Product.getById(item.productId);
      const qty = Number(item.qty || item.quantity);

      if (!product) throw new Error('Product not found.');
      if (!Number.isInteger(qty) || qty <= 0) {
        throw new Error('Order item quantity must be a positive integer.');
      }

      return {
        product,
        qty,
        subtotal: +(product.price * qty).toFixed(2),
      };
    });

    const subtotal = +lines.reduce((sum, line) => sum + line.subtotal, 0).toFixed(2);
    const tax = +(subtotal * 0.08).toFixed(2);
    const total = +(subtotal + tax).toFixed(2);

    return Order.add({
      id: 'ORD-' + Date.now(),
      userId: customer.id,
      email: customer.email,
      items: lines,
      subtotal,
      tax,
      total,
      name: name || customer.name,
      address: address || customer.address,
      placedAt: new Date().toLocaleString('vi-VN'),
      createdBy: actor.id,
      createdByRole: Account.classify(actor),
    });
  }

  static updateStatus(orderId, status) {
    const orders = Order.getAll();
    const idx = orders.findIndex(o => o.id === String(orderId));
    if (idx === -1) throw new Error('Order not found.');
    orders[idx].status = status;
    orders[idx].updatedAt = new Date().toISOString();
    writeOrders(orders);
    return orders[idx];
  }

  static count() {
    return Order.getAll().length;
  }

  static totalRevenue() {
    return +Order.getAll().reduce((s, o) => s + (o.total || 0), 0).toFixed(2);
  }
}

module.exports = Order;
