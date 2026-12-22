import express from "express";
import cors from "cors";
import userRoutes from "./modules/users/user.route";
import categoryRoutes from "./modules/categories/category.route";
import listingRoutes from "./modules/listings/listing.route";
import orderRoutes from "./modules/orders/order.route";
import paymentRoutes from "./modules/payments/payment.route";
import reviewRoutes from "./modules/reviews/review.route";
import sellerApplicationRoutes from "./modules/sellerApplications/sellerApplication.route";
import aiRoutes from "./modules/ai/ai.route";
import authRoutes from "./modules/auth/auth.route";
import analyticsRoutes from "./modules/analytics/analytics.route";
import savedItemsRoutes from "./modules/savedItems/savedItems.route";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Health Check Route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Bechedaw Server is Running!",  });
});

// User Routes
app.use("/api/users", userRoutes);

// Category Routes
app.use("/api/categories", categoryRoutes);

// Listing Routes
app.use("/api/listings", listingRoutes);

// Order Routes
app.use("/api/orders", orderRoutes);

// Payment Routes
app.use("/api/payments", paymentRoutes);

// Review Routes
app.use("/api/reviews", reviewRoutes);

// Seller Application Routes
app.use("/api/seller-applications", sellerApplicationRoutes);

//ai routes
app.use("/api/ai", aiRoutes);

//auth routes
app.use("/api/auth", authRoutes);

//analytics routes
app.use("/api/analytics", analyticsRoutes);

// Saved Items Routes
app.use("/api/saved-items", savedItemsRoutes);

export default app;