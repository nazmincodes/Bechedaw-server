import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";

import userRoutes from "./modules/users/user.route.js";
import categoryRoutes from "./modules/categories/category.route.js";
import listingRoutes from "./modules/listings/listing.route.js";
import orderRoutes from "./modules/orders/order.route.js";
import paymentRoutes from "./modules/payments/payment.route.js";
import reviewRoutes from "./modules/reviews/review.route.js";
import sellerApplicationRoutes from "./modules/sellerApplications/sellerApplication.route.js";
import aiRoutes from "./modules/ai/ai.route.js";
import authRoutes from "./modules/auth/auth.route.js";
import analyticsRoutes from "./modules/analytics/analytics.route.js";
import savedItemsRoutes from "./modules/savedItems/savedItems.route.js";

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

// BetterAuth route — before express.json()
app.all("/api/better-auth/*splat", toNodeHandler(auth));

// Existing authentication routes
app.use("/api/auth", express.json(), authRoutes);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Bechedaw Server is Running!",
  });
});

app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/seller-applications", sellerApplicationRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/saved-items", savedItemsRoutes);

export default app;
