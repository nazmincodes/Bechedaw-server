import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";
import User from "../modules/users/user.model.js";

const client = new MongoClient(process.env.MONGODB_URI!);
const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),

  baseURL: process.env.BETTER_AUTH_URL!,
  basePath: "/api/better-auth",
  secret: process.env.BETTER_AUTH_SECRET!,

  trustedOrigins: [
    "http://localhost:3000",
    "https://bechedaw-client-orcin.vercel.app",
    ...(process.env.FRONTEND_URL
      ? [process.env.FRONTEND_URL.replace(/\/$/, "")]
      : []),
  ],

  advanced: {
    crossOriginCookies: {
      enabled: true,
    },
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
      httpOnly: true,
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        after: async (newUser) => {
          await User.updateOne(
            { email: newUser.email.toLowerCase() },
            {
              $set: {
                name: newUser.name,
                email: newUser.email.toLowerCase(),
                ...(typeof newUser.phone === "string" ? { phone: newUser.phone } : {}),
              },
              $setOnInsert: {
                password: "BETTER_AUTH_MANAGED",
                role: "USER",
              },
            },
            { upsert: true }
          );
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        expirationTime: "7d",
      },
    }),
  ],
});

