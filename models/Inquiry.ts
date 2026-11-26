import { Schema, model, models, type Model, type Types } from "mongoose";
import type { InquiryStatus } from "@/lib/types";

export interface IInquiry {
  _id: Types.ObjectId;
  property: Types.ObjectId;
  buyer: Types.ObjectId;
  agent: Types.ObjectId;
  message: string;
  reply: string;
  status: InquiryStatus;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<IInquiry>(
  {
    property: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    buyer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    agent: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    reply: { type: String, default: "", maxlength: 2000 },
    status: {
      type: String,
      enum: ["new", "replied", "closed"] as const,
      default: "new",
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

inquirySchema.index({ property: 1, status: 1 });
inquirySchema.index({ agent: 1, status: 1 });
inquirySchema.index({ buyer: 1, createdAt: -1 });
inquirySchema.index(
  { property: 1, buyer: 1 },
  { unique: true, partialFilterExpression: { active: true } },
);

export const Inquiry: Model<IInquiry> =
  (models.Inquiry as Model<IInquiry>) ||
  model<IInquiry>("Inquiry", inquirySchema);
