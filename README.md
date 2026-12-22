# Bechedaw – Backend API

Bechedaw is a community-based buy and sell marketplace for pre-owned products. This repository contains the backend REST API built with Node.js, Express.js, TypeScript, and MongoDB.

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing.
- Role-based access control.
- Protected API routes.
- Blocked and suspended account protection.

### User Management
- Retrieve user profiles.
- Admin can view all users.
- Block and unblock users.
- Suspend and reactivate sellers.
- Verify user accounts.

### Seller Management
- Submit seller applications.
- Admin can review applications.
- Approve or reject seller applications.
- Approved users receive SELLER role.

### Listing Management
- Create product listings.
- Retrieve approved listings.
- Retrieve individual product details.
- Manage personal listings.
- Update and delete listings.
- Admin can approve or reject listings.
- Search and filter listings.

### Order Management
- Place product orders.
- View buyer order history.
- View seller orders.
- Update order status.
- Manage delivery information.

### Payment Management
- Create payment records.
- Support STRIPE and SSLCOMMERZ payment method selections.
- Prevent duplicate payments for already-paid orders.
- Admin can view payment transactions.

**Note:** Live Stripe and SSLCommerz payment gateway processing is not yet integrated.

### Reviews and Saved Items
- Submit product reviews.
- View personal reviews.
- Save favorite listings.
- Remove saved listings.
- Retrieve saved items.

### AI Shopping Assistant
- Google Gemini AI integration.
- AI-powered shopping assistance.
- Product recommendations based on marketplace listings.

### Analytics
- Total users and sellers.
- Listing statistics.
- Order statistics.
- Marketplace revenue statistics.

## Technology Stack

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Google Gemini AI
- dotenv

## Project Structure

```text id="q5w6er"
Bechedaw-server/
│
├── src/
│   ├── config/
│   ├── middlewares/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── categories/
│   │   ├── listings/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── reviews/
│   │   ├── sellerApplications/
│   │   ├── savedItems/
│   │   ├── analytics/
│   │   └── ai/
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account or local MongoDB
- Git

### Installation

Clone the backend repository:

```bash id="o1p4xr"
git clone YOUR_BACKEND_REPOSITORY_URL
```

Navigate to the backend folder:

```bash id="p2t7va"
cd Bechedaw-server
```

Install dependencies:

```bash id="m9k3fz"
npm install
```

## Environment Variables

Create a `.env` file in the backend root directory.

Add the following variables:

```env id="h8s2qn"
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Replace the example values with your actual credentials.

**Important:** Never upload your `.env` file or expose API keys and database credentials on GitHub.

## Run the Server

Start the development server:

```bash id="r4y6wb"
npm run dev
```

The backend will run at:

```text id="z7c3kp"
http://localhost:5000
```

Health check endpoint:

```text id="v2n5jd"
http://localhost:5000/api/health
```

## API Endpoints

| Module | Base Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Users | `/api/users` |
| Categories | `/api/categories` |
| Listings | `/api/listings` |
| Orders | `/api/orders` |
| Payments | `/api/payments` |
| Reviews | `/api/reviews` |
| Seller Applications | `/api/seller-applications` |
| Saved Items | `/api/saved-items` |
| Analytics | `/api/analytics` |
| AI Assistant | `/api/ai` |

### Authentication and Roles

The application supports three roles:

- USER – Buyer
- SELLER – Approved seller
- ADMIN – Administrator

Protected endpoints require a valid JWT token in the Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Security

- Passwords are stored using hashing.
- JWT authentication protects private routes.
- Role-based middleware restricts unauthorized access.
- Blocked users are denied access.
- Suspended sellers cannot access seller-only features.
- Admin-only operations are protected.

## Important Notes

- New listings have PENDING status by default.
- Only approved listings are publicly available.
- Seller applications require admin approval.
- Payment records can be created, but real payment gateway processing is not yet available.

## Future Improvements

- Integrate Stripe or SSLCommerz.
- Add advanced search and pagination.
- Improve transaction processing.
- Deploy the backend API.

## License

This project was developed as a marketplace application assignment.
