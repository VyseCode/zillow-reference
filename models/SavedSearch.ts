import { Schema, model, models, type Model, type Types } from "mongoose";
import type { SearchFilters } from "@/lib/types";

export interface ISavedSearch {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  name: string;
  filters: SearchFilters;
  createdAt: Date;
  updatedAt: Date;
}

const savedSearchSchema = new Schema<ISavedSearch>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    filters: {
      city: { type: String, default: undefined },
      minPrice: { type: Number, default: undefined },
      maxPrice: { type: Number, default: undefined },
      beds: { type: Number, default: undefined },
      baths: { type: Number, default: undefined },
      type: { type: String, default: undefined },
      status: { type: String, default: undefined },
      sort: { type: String, default: undefined },
      q: { type: String, default: undefined },
    },
  },
  { timestamps: true },
);

savedSearchSchema.index({ user: 1, createdAt: -1 });

export const SavedSearch: Model<ISavedSearch> =
  (models.SavedSearch as Model<ISavedSearch>) ||
  model<ISavedSearch>("SavedSearch", savedSearchSchema);
