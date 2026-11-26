import { Schema, model, models, type Model, type Types } from "mongoose";
import type { PropertyStatus, PropertyType } from "@/lib/types";

export interface IProperty {
  _id: Types.ObjectId;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  type: PropertyType;
  status: PropertyStatus;
  imageUrls: string[];
  latitude?: number;
  longitude?: number;
  agent: Types.ObjectId;
  viewsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const propertySchema = new Schema<IProperty>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    address: { type: String, required: true, trim: true, maxlength: 200 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 40 },
    zip: { type: String, required: true, trim: true, maxlength: 12 },
    price: { type: Number, required: true, min: 0 },
    beds: { type: Number, required: true, min: 0, max: 50 },
    baths: { type: Number, required: true, min: 0, max: 50 },
    sqft: { type: Number, required: true, min: 0, max: 1000000 },
    type: {
      type: String,
      enum: ["house", "apartment", "condo"] as const,
      required: true,
    },
    status: {
      type: String,
      enum: ["for-sale", "for-rent", "sold"] as const,
      required: true,
      default: "for-sale",
    },
    imageUrls: { type: [String], default: [] },
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 },
    agent: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    viewsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

propertySchema.index({ status: 1, price: 1 });
propertySchema.index({ city: 1, status: 1 });
propertySchema.index({ type: 1, status: 1 });
propertySchema.index({ agent: 1, createdAt: -1 });
propertySchema.index({ price: -1 });
propertySchema.index({ createdAt: -1 });
propertySchema.index({
  title: "text",
  address: "text",
  city: "text",
  description: "text",
});

export const Property: Model<IProperty> =
  (models.Property as Model<IProperty>) ||
  model<IProperty>("Property", propertySchema);
