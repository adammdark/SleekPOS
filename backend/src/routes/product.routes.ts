import { Router, Request, Response } from 'express';
import Product from '../models/product.model.js';

const router = Router();

// GET all products
router.get('/', async (req: Request, res: Response) => {
  try {
    const products = await Product.find().sort({ category: 1, name: 1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: 'Error retrieving products', error: error.message });
  }
});

// GET single product
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    res.json(product);
  } catch (error: any) {
    res.status(500).json({ message: 'Error retrieving product', error: error.message });
  }
});

// POST create product
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, sku, price, cost, stock, category, lowStockThreshold } = req.body;
    
    // Check if sku or name already exists
    const existingSku = await Product.findOne({ sku });
    if (existingSku) {
      res.status(400).json({ message: `Product with SKU "${sku}" already exists` });
      return;
    }

    const existingName = await Product.findOne({ name });
    if (existingName) {
      res.status(400).json({ message: `Product with name "${name}" already exists` });
      return;
    }

    const product = new Product({
      name,
      sku,
      price: Number(price),
      cost: Number(cost),
      stock: Number(stock || 0),
      category,
      lowStockThreshold: Number(lowStockThreshold || 10),
    });

    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (error: any) {
    res.status(400).json({ message: 'Error creating product', error: error.message });
  }
});

// PUT update product and/or stock receipt
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { name, sku, price, cost, stock, category, lowStockThreshold, stockReceived } = req.body;
    
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    // Verify uniqueness of name and sku if they are being changed
    if (sku && sku !== product.sku) {
      const existingSku = await Product.findOne({ sku });
      if (existingSku) {
        res.status(400).json({ message: `SKU "${sku}" is already in use` });
        return;
      }
      product.sku = sku;
    }

    if (name && name !== product.name) {
      const existingName = await Product.findOne({ name });
      if (existingName) {
        res.status(400).json({ message: `Product name "${name}" is already in use` });
        return;
      }
      product.name = name;
    }

    if (price !== undefined) product.price = Number(price);
    if (cost !== undefined) product.cost = Number(cost);
    if (category !== undefined) product.category = category;
    if (lowStockThreshold !== undefined) product.lowStockThreshold = Number(lowStockThreshold);

    // Update stock: directly or via stockReceived addition
    if (stockReceived !== undefined) {
      product.stock += Number(stockReceived);
    } else if (stock !== undefined) {
      product.stock = Number(stock);
    }

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error: any) {
    res.status(400).json({ message: 'Error updating product', error: error.message });
  }
});

// DELETE product
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    res.json({ message: 'Product deleted successfully', product });
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting product', error: error.message });
  }
});

export default router;
