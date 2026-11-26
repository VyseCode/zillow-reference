import { Types } from "mongoose";
import { z } from "zod";
import type { SearchFilters } from "@/lib/types";

export const objectIdSchema = z
  .string()
  .refine((value) => Types.ObjectId.isValid(value), "Invalid id");

const imageUrlSchema = z.string().refine(
  (value) => /^https?:\/\//i.test(value) || value.startsWith("/"),
  "Enter a valid image URL",
);

const propertyFilterObject = z.object({
  city: z.string().trim().min(1).max(80).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  beds: z.coerce.number().int().min(0).max(50).optional(),
  baths: z.coerce.number().min(0).max(50).optional(),
  type: z.enum(["house", "apartment", "condo"]).optional(),
  status: z.enum(["for-sale", "for-rent", "sold"]).optional(),
  sort: z.enum(["newest", "price-asc", "price-desc"]).optional(),
  q: z.string().trim().min(1).max(100).optional(),
});

const validRange = (value: { minPrice?: number; maxPrice?: number }) =>
  value.minPrice === undefined ||
  value.maxPrice === undefined ||
  value.minPrice <= value.maxPrice;

export const propertyFilterSchema = propertyFilterObject.refine(validRange, { message: "Minimum price cannot exceed maximum price",
  path: ["minPrice"],
});

export const propertyQuerySchema = propertyFilterObject
  .extend({
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .refine(validRange, { message: "Minimum price cannot exceed maximum price", path: ["minPrice"] });

const QUERY_KEYS = [
  "city",
  "minPrice",
  "maxPrice",
  "beds",
  "baths",
  "type",
  "status",
  "sort",
  "q",
  "page",
  "limit",
] as const;

export function parsePropertyQuery(searchParams: URLSearchParams) {
  const raw: Record<string, string> = {};
  for (const key of QUERY_KEYS) {
    const value = searchParams.get(key);
    if (value !== null && value.trim() !== "") raw[key] = value;
  }
  return propertyQuerySchema.parse(raw);
}

export const agentQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  q: z.string().trim().min(1).max(100).optional(),
});

export function parseAgentQuery(searchParams: URLSearchParams) {
  const raw: Record<string, string> = {};
  const page = searchParams.get("page");
  const limit = searchParams.get("limit");
  const q = searchParams.get("q");
  if (page) raw.page = page;
  if (limit) raw.limit = limit;
  if (q && q.trim()) raw.q = q;
  return agentQuerySchema.parse(raw);
}

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
  role: z.enum(["buyer", "agent"]).default("buyer"),
  phone: z.string().trim().max(30).optional().default(""),
  agency: z.string().trim().max(100).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export const propertyCreateSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000),
  address: z.string().trim().min(2).max(200),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(40),
  zip: z.string().trim().min(3).max(12),
  price: z.coerce.number().min(0, "Price cannot be negative").max(1000000000),
  beds: z.coerce.number().int().min(0).max(50),
  baths: z.coerce.number().min(0).max(50),
  sqft: z.coerce.number().int().min(0).max(1000000),
  type: z.enum(["house", "apartment", "condo"]),
  status: z.enum(["for-sale", "for-rent", "sold"]).default("for-sale"),
  imageUrls: z.array(imageUrlSchema).max(10).default([]),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
});

export const propertyUpdateSchema = propertyCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: "Provide at least one field to update" },
);

export const inquiryQuerySchema = z.object({
  status: z.enum(["new", "replied", "closed"]).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export function parseInquiryQuery(searchParams: URLSearchParams) {
  const raw: Record<string, string> = {};
  const status = searchParams.get("status");
  const page = searchParams.get("page");
  const limit = searchParams.get("limit");
  if (status) raw.status = status;
  if (page) raw.page = page;
  if (limit) raw.limit = limit;
  return inquiryQuerySchema.parse(raw);
}

export const inquiryCreateSchema = z.object({
  propertyId: objectIdSchema,
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000),
});

export const inquiryUpdateSchema = z
  .object({
    reply: z.string().trim().max(2000).optional(),
    status: z.enum(["replied", "closed"]).optional(),
  })
  .refine((value) => value.reply !== undefined || value.status !== undefined, {
    message: "Provide a reply or a status change",
  });

export const favoriteCreateSchema = z.object({ propertyId: objectIdSchema });

export const savedSearchCreateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  filters: propertyFilterSchema.default({}),
});

export function filtersToQueryString(filters: SearchFilters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }
  return params.toString();
}
