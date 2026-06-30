import { Router, Request, Response } from 'express';
import Sale from '../models/sale.model.js';
import Product from '../models/product.model.js';

const router = Router();

// GET all sales (Invoice History)
router.get('/', async (req: Request, res: Response) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 });
    res.json(sales);
  } catch (error: any) {
    res.status(500).json({ message: 'Error retrieving sales history', error: error.message });
  }
});

// GET sales stats and reporting
router.get('/stats', async (req: Request, res: Response) => {
  try {
    // 1. Calculate financial aggregates (Revenue, Profit, Costs)
    const sales = await Sale.find();
    let totalRevenue = 0;
    let totalCost = 0;
    let totalDiscount = 0;
    
    sales.forEach(sale => {
      totalRevenue += sale.total;
      totalDiscount += sale.discount;
      sale.items.forEach(item => {
        totalCost += (item.cost * item.quantity);
      });
    });

    const netProfit = totalRevenue - totalCost;

    // 2. Count low stock items
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$stock', '$lowStockThreshold'] }
    });
    const lowStockCount = lowStockProducts.length;

    // 3. Top selling products
    const topProductsAgg = await Sale.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.name' },
          quantitySold: { $sum: '$items.quantity' },
          revenueGenerated: { $sum: '$items.total' }
        }
      },
      { $sort: { quantitySold: -1 } },
      { $limit: 5 }
    ]);

    // 4. Sales Trends (Daily sales for the last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyTrendsAgg = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Fill in missing days for the chart trend to ensure we have a full 7-day list
    const dailyTrends: { date: string; revenue: number; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split('T')[0];
      const match = dailyTrendsAgg.find(t => t._id === dateString);
      dailyTrends.push({
        date: new Date(dateString).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        revenue: match ? match.revenue : 0,
        count: match ? match.count : 0
      });
    }

    res.json({
      summary: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalCost: Math.round(totalCost * 100) / 100,
        netProfit: Math.round(netProfit * 100) / 100,
        totalSalesCount: sales.length,
        lowStockCount,
      },
      topProducts: topProductsAgg,
      dailyTrends,
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Error aggregating statistics', error: error.message });
  }
});

// POST checkout / create sale
router.post('/', async (req: Request, res: Response) => {
  try {
    const { items, discount, paymentMethod, customerName, customerPhone } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ message: 'Cart items are required' });
      return;
    }

    const processedItems = [];
    let subtotal = 0;
    const productsToUpdate = [];

    // 1. Verify stock availability and collect product data
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        res.status(404).json({ message: `Product with ID ${item.productId} not found` });
        return;
      }

      if (product.stock < item.quantity) {
        res.status(400).json({
          message: `Insufficient stock for product "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`
        });
        return;
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      processedItems.push({
        productId: product._id as any,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
        cost: product.cost,
        total: itemTotal,
      });

      // Stock reduction preparation
      product.stock -= item.quantity;
      productsToUpdate.push(product);
    }

    // 2. Perform financial calculations
    const taxRate = 0.10; // Default 10% tax rate
    const tax = subtotal * taxRate;
    const discountAmt = Number(discount || 0);
    const total = Math.max(0, subtotal + tax - discountAmt);

    // 3. Generate unique invoice number
    const dateCode = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randCode = Math.floor(1000 + Math.random() * 9000);
    const invoiceNumber = `INV-${dateCode}-${randCode}`;

    // 4. Save stock deductions
    for (const product of productsToUpdate) {
      await product.save();
    }

    // 5. Save sale transaction
    const sale = new Sale({
      invoiceNumber,
      items: processedItems,
      subtotal,
      tax,
      discount: discountAmt,
      total,
      paymentMethod,
      customerName,
      customerPhone,
    });

    const savedSale = await sale.save();
    res.status(201).json(savedSale);
  } catch (error: any) {
    res.status(500).json({ message: 'Error processing sale checkout', error: error.message });
  }
});

export default router;
