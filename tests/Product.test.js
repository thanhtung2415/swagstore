'use strict';

const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');

const dataFile = path.join(__dirname, '..', 'data', 'products.json');
const backup = path.join(__dirname, '..', 'data', 'products.json.bak');

beforeAll(() => {
  if (fs.existsSync(dataFile)) fs.copyFileSync(dataFile, backup);
});

afterAll(() => {
  if (fs.existsSync(backup)) {
    fs.copyFileSync(backup, dataFile);
    fs.unlinkSync(backup);
  }
});

beforeEach(() => {
  if (fs.existsSync(backup)) fs.copyFileSync(backup, dataFile);
});

afterEach(() => {
  if (fs.existsSync(backup)) fs.copyFileSync(backup, dataFile);
});

describe('Product model', () => {
  test('getAll returns all products', () => {
    const products = Product.getAll();
    expect(products).toBeInstanceOf(Array);
    expect(products.length).toBeGreaterThanOrEqual(6);
  });

  test('getById returns the correct product', () => {
    const product = Product.getById(1);
    expect(product).toBeDefined();
    expect(product.id).toBe(1);
    expect(product.name).toContain('Sauce Labs Backpack');
  });

  test('getById returns undefined for missing product', () => {
    expect(Product.getById(999)).toBeUndefined();
  });

  test('getCategories returns unique categories', () => {
    const categories = Product.getCategories();
    expect(Array.isArray(categories)).toBe(true);
    expect(new Set(categories).size).toBe(categories.length);
    expect(categories).toEqual(expect.arrayContaining(['Accessories', 'Apparel', 'Outdoor']));
  });

  test('getTypes returns unique types from JSON', () => {
    const types = Product.getTypes();
    expect(Array.isArray(types)).toBe(true);
    expect(new Set(types).size).toBe(types.length);
    expect(types).toEqual(expect.arrayContaining(['Backpack', 'T-Shirt', 'Onesie']));
  });

  test('create adds a new product', () => {
    const created = Product.create({
      id: 999,
      name: 'Swag Test Cap',
      price: 18.5,
      category: 'Accessories',
      type: 'Cap',
      desc: 'A cap for testers.',
    });

    expect(created).toMatchObject({ id: 999, name: 'Swag Test Cap', price: 18.5 });
    expect(Product.getById(999)).toBeDefined();
  });

  test('update changes existing product fields', () => {
    const updated = Product.update(1, { name: 'Updated Backpack', price: 31.99 });

    expect(updated.name).toBe('Updated Backpack');
    expect(updated.price).toBe(31.99);
    expect(Product.getById(1).name).toBe('Updated Backpack');
  });

  test('delete removes a product', () => {
    const removed = Product.delete(2);

    expect(removed.id).toBe(2);
    expect(Product.getById(2)).toBeUndefined();
  });

  test('rejects invalid product data', () => {
    expect(() => Product.create({ name: '', price: 10 })).toThrow('Product name is required.');
    expect(() => Product.create({ name: 'Bad Product', price: 0 })).toThrow('Product price');
  });
});
