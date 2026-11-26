import { Schema, model, models, type Model, type Types } from "mongoose";
import type { UserRole } from "@/lib/types";

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  agency: string;
  bio: string;
  avatarUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["buyer", "agent"] as const,
      default: "buyer",
      index: true,
    },
    phone: { type: String, default: "", maxlength: 30 },
    agency: { type: String, default: "", maxlength: 100 },
    bio: { type: String, default: "", maxlength: 1000 },
    avatarUrl: { type: String, default: "" },
  },
  { timestamps: true },
);

export const User: Model<IUser> =
  (models.User as Model<IUser>) || model<IUser>("User", userSchema);
