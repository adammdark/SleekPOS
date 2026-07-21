import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDB } from './db.js';
import productRouter from './routes/product.routes.js';
import saleRouter from './routes/sale.routes.js';

const app = express();
const port = process.env.PORT || 5000;

// Enable CORS for frontend requests
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Register API Routes
app.use('/api/products', productRouter);
app.use('/api/sales', saleRouter); 

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Basic global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

// Connect to Database and start server
async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`Backend server is running on http://localhost:${port}`); 
  });
}

startServer();
