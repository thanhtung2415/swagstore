'use strict';

const fs = require('fs');
const path = require('path');
const types = require('../data/types.json');
const Category = require('./Category');

const dataFile = path.join(__dirname, '..', 'data', 'products.json');

function readProducts() {
  try {
    const raw = fs.readFileSync(dataFile, 'utf8');
    const products = raw ? JSON.parse(raw) : [];
    return Array.isArray(products) ? products : [];
  } catch (_) {
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(dataFile, JSON.stringify(products, null, 2));
}

function normalizeProduct(input, existing = {}) {
  const next = { ...existing, ...input };

  if (!next.name || String(next.name).trim().length < 2) {
    throw new Error('Product name is required.');
  }

  const price = Number(next.price);
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('Product price must be greater than 0.');
  }

  return {
    ...next,
    id: Number(next.id),
    name: String(next.name).trim(),
    price: +price.toFixed(2),
    image: next.image || '/images/backpack.svg',
    category: next.category || 'General',
    type: next.type || 'General',
    badge: next.badge || null,
    desc: next.desc || '',
  };
}

class Product {
  static getAll()      { return readProducts(); }
  static getById(id)   { return Product.getAll().find(p => p.id === Number(id)); }
  static getCategories() {
    return Category.getAll();
  }
  static getTypes() {
    return types;
  }

  static create(input) {
    const products = Product.getAll();
    const id = input.id ? Number(input.id) : Math.max(0, ...products.map(p => Number(p.id) || 0)) + 1;
    if (products.some(p => Number(p.id) === id)) {
      throw new Error('Product id already exists.');
    }

    const product = normalizeProduct({ ...input, id });
    products.push(product);
    writeProducts(products);
    return product;
  }

  static update(id, fields) {
    const products = Product.getAll();
    const idx = products.findIndex(p => Number(p.id) === Number(id));
    if (idx === -1) throw new Error('Product not found.');

    const product = normalizeProduct({ ...fields, id: Number(id) }, products[idx]);
    products[idx] = product;
    writeProducts(products);
    return product;
  }

  static delete(id) {
    const products = Product.getAll();
    const idx = products.findIndex(p => Number(p.id) === Number(id));
    if (idx === -1) throw new Error('Product not found.');

    const [removed] = products.splice(idx, 1);
    writeProducts(products);
    return removed;
  }
}

module.exports = Product;
