import mongoose, { Schema } from "mongoose";

const savedItemsSchema = new Schema(
  {
    buyer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    listing: {
      type: Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate saved items
savedItemsSchema.index(
  { buyer: 1, listing: 1 },
  { unique: true }
);

const SavedItem = mongoose.model("SavedItem", savedItemsSchema);

export default SavedItem;