# 🧾 SleekPOS - A POS & Inventory Management System

A full-stack Point-of-Sale (POS) and inventory management web application built with the MERN stack. It features a dedicated billing window for sales and an admin dashboard for tracking stock, sales performance, and product management.

## ✨ Features

- 🛍️ **POS Billing Window** — Quickly bill products for a sale in a dedicated point-of-sale interface
- 📊 **Admin Dashboard** — View sales stats and business performance at a glance
- ⚠️ **Low Stock Indications** — Automatic alerts/highlights for products running low in inventory
- 🔔 **Custom Toasts** — Styled notifications built with Tailwind CSS for actions and alerts
- 📦 **Product Management** — Add, update, and delete products from inventory
- 📈 **Sales Dashboard** — Visual breakdown of sales data for tracking business performance

## 🛠️ Tech Stack

**Frontend**
- React
- Tailwind CSS

**Backend**
- Node.js
- Express.js
- MongoDB

## ⚙️ Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB Atlas account (or local MongoDB instance)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/pos-inventory-system.git
   cd pos-inventory-system
   ```

2. **Set up the backend**
   ```bash
   cd backend
   npm install
   ```

   Create a `.env` file in the `backend` folder:
   ```env
   MONGODB_URI=your_mongodb_uri
   PORT=5000
   FRONTEND_URL=http://localhost:5173
   ```
   
   Run the backend:
   ```bash
   npm run dev
   ```

3. **Set up the frontend**
   ```bash
   cd ../frontend
   npm install
   ```

   Create a `.env` file in the `frontend` folder:
   ```env
   VITE_SERVER_URL=http://localhost:5000
   ```

   Run the frontend:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser 🎉

## 🌐 Deployment & Live Demo

This project deployed on [**Render**](https://render.com/) To see the live demo click [here](https://sleekpos-frontend.onrender.com)


## 🔑 Core Flows

- **POS Window** — Staff select products and generate a bill in a fast, streamlined checkout interface.
- **Admin Window** — Admins monitor sales stats, view low-stock alerts, and manage the product catalog (add, update, delete).
- **Notifications** — Custom Tailwind-styled toasts confirm actions like adding a product, completing a sale, or errors.

## 🚀 Future Improvements

- Role-based access control (cashier vs admin)
- Downloadable sales/inventory reports
- Barcode scanning support for billing

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

## 👤 Author

- GitHub: [M A Hussain](https://github.com/adammdark)
- LinkedIn: [M A Hussain](https://linkedin.com/in/m-a-hussain-76727a33a)
