# Bechedaw – Backend API

Bechedaw is a community-based buy and sell marketplace for pre-owned products. This repository contains the backend REST API built with Node.js, Express.js, TypeScript, and MongoDB.

## Live Backend

- **Live API:** https://bechedaw-server-zszm.onrender.com
- **GitHub Repository:** https://github.com/nazmincodes/Bechedaw-server
- **Health Check:** https://bechedaw-server-zszm.onrender.com/api/health

## Features

### Authentication & Authorization

- User registration and login using BetterAuth.
- JWT-based authentication and token verification.
- Password hashing.
- Role-based access control (RBAC).
- Google authentication.
- Protected API routes.
- Blocked user and suspended seller protection.

### User Management

- Retrieve user profiles.
- Admin can view all users.
- Block and unblock users.
- Suspend and reactivate sellers.
- Verify user accounts.

### Seller Management

- Users can submit seller applications.
- Admin can review seller applications.
- Admin can approve or reject applications.
- Approved applicants receive the SELLER role.

### Listing Management

- Create, update, and delete product listings.
- Admin approval and rejection of listings.
- Only approved listings are publicly available.
- Search by title and description.
- Filter by category, condition, price, and location.
- Sort by newest, price, and popularity.
- Pagination support.
- Listing view tracking.

### Order Management

- Buyers can place orders.
- Buyers can view their order history.
- Sellers can view and manage their orders.
- Order status management.
- Admin can view and manage all orders.

### Payment Management

- SSLCommerz Sandbox integration.
- Payment initiation and verification.
- Success, failure, cancel, and IPN callbacks.
- Transaction records.
- Duplicate payment prevention.
- Admin transaction management.

**Note:** SSLCommerz Sandbox payment flow has been tested. Live payment processing has not been verified. Stripe integration is not currently available.

### Reviews and Saved Items

- Buyers can save favorite listings.
- Retrieve and remove saved items.
- Buyers can review products after successful delivery.
- Admin can view and manage reviews.

### AI Shopping Assistant

- Google Gemini AI integration.
- Shopping assistance based on marketplace listings.
- Product recommendations from approved listings.
- Backend-controlled AI API integration.

### Admin Dashboard & Analytics

- User and seller statistics.
- Listing status statistics.
- Order statistics.
- Revenue statistics.
- Monthly revenue information.
- Popular category statistics.
- Seller analytics.
- Seller application trends.

## Technology Stack

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- BetterAuth
- JSON Web Token (JWT)
- bcryptjs
- Google Gemini AI
- SSLCommerz
- dotenv

## Project Structure

```text
Bechedaw-server/
├── src/
│   ├── config/
│   ├── lib/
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
│   ├── app.ts
│   └── server.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas or local MongoDB
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/nazmincodes/Bechedaw-server.git
```

Navigate to the project directory:

```bash
cd Bechedaw-server
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the backend root directory.

Configure the required environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key

BETTER_AUTH_URL=http://localhost:5000
BETTER_AUTH_SECRET=your_better_auth_secret

FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000

SSLCOMMERZ_STORE_ID=your_store_id
SSLCOMMERZ_STORE_PASSWORD=your_store_password
SSLCOMMERZ_IS_SANDBOX=true
```

Replace the placeholder values with your own credentials.

**Security:** Never upload `.env` files, database credentials, API keys, or secret values to GitHub.

## Run the Server

Start the development server:

```bash
npm run dev
```

Build the project:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

Local backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

## API Endpoints

| Module | Base Endpoint |
|---|---|
| BetterAuth | `/api/better-auth` |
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

## User Roles

The application supports three roles:

- **USER:** Buyer
- **SELLER:** Approved seller
- **ADMIN:** Administrator

Protected API endpoints require valid authentication. Role-based middleware controls access to restricted operations.

## Security

- Password hashing.
- JWT authentication and verification.
- Role-based authorization.
- Protected API routes.
- Blocked account protection.
- Suspended seller protection.
- Ownership checks for user and seller resources.
- Server-side payment verification.

## Important Notes

- New listings are created with PENDING status.
- Only APPROVED listings are publicly available.
- Seller applications require admin approval.
- Buyers can review products after delivery.
- SSLCommerz Sandbox payment processing has been tested.
- Production payment gateway processing has not been verified.

## License

This project was developed as a marketplace application assignment.