import { Types } from "mongoose";
import { Favorite } from "@/models/Favorite";
import { Inquiry } from "@/models/Inquiry";
import { Property } from "@/models/Property";
import { SavedSearch } from "@/models/SavedSearch";
import { User } from "@/models/User";
import type {
  AgentDTO,
  DashboardDTO,
  InquiryDTO,
  InquiryStatus,
  PagedResult,
  PropertyAuthorDTO,
  PropertyDTO,
  PropertyStatus,
  PropertyType,
  SavedSearchDTO,
  UserDTO,
  UserRole,
} from "@/lib/types";
import type { SearchFilters } from "@/lib/types";

type PropertyFilters = SearchFilters & { page: number; limit: number };

type LeanUser = {
  _id: Types.ObjectId;
  name: string;
  avatarUrl?: string;
  agency?: string;
  email?: string;
  bio?: string;
};

type LeanProperty = {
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
  imageUrls?: string[];
  latitude?: number;
  longitude?: number;
  viewsCount?: number;
  agent: LeanUser | null;
  createdAt: Date;
  updatedAt: Date;
};

type LeanFavorite = {
  _id: Types.ObjectId;
  property: LeanProperty | null;
  createdAt: Date;
};

type LeanInquiry = {
  _id: Types.ObjectId;
  property: { _id: Types.ObjectId; title: string; imageUrls?: string[] } | null;
  buyer: LeanUser | null;
  agent: LeanUser | null;
  message: string;
  reply?: string;
  status: InquiryStatus;
  createdAt: Date;
  updatedAt: Date;
};

type LeanSavedSearch = {
  _id: Types.ObjectId;
  name: string;
  filters: SearchFilters;
  createdAt: Date;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toAuthor(user: LeanUser | null): PropertyAuthorDTO {
  if (!user) {
    return { id: "", name: "Former agent", avatarUrl: "", agency: "" };
  }
  return {
    id: user._id.toString(),
    name: user.name,
    avatarUrl: user.avatarUrl ?? "",
    agency: user.agency ?? "",
  };
}

function toProperty(doc: LeanProperty, favorited: boolean): PropertyDTO {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    address: doc.address,
    city: doc.city,
    state: doc.state,
    zip: doc.zip,
    price: doc.price,
    beds: doc.beds,
    baths: doc.baths,
    sqft: doc.sqft,
    type: doc.type,
    status: doc.status,
    imageUrls: doc.imageUrls ?? [],
    latitude: doc.latitude ?? null,
    longitude: doc.longitude ?? null,
    viewsCount: doc.viewsCount ?? 0,
    favoritedByMe: favorited,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
    agent: toAuthor(doc.agent),
  };
}

function toInquiry(doc: LeanInquiry): InquiryDTO {
  return {
    id: doc._id.toString(),
    propertyId: doc.property?._id.toString() ?? "",
    propertyTitle: doc.property?.title ?? "Removed listing",
    propertyImage: doc.property?.imageUrls?.[0] ?? "",
    buyer: {
      id: doc.buyer?._id.toString() ?? "",
      name: doc.buyer?.name ?? "Former member",
      email: doc.buyer?.email ?? "",
      avatarUrl: doc.buyer?.avatarUrl ?? "",
    },
    agent: {
      id: doc.agent?._id.toString() ?? "",
      name: doc.agent?.name ?? "Former agent",
    },
    message: doc.message,
    reply: doc.reply ?? "",
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function paged<T>(
  items: T[],
  page: number,
  limit: number,
  total: number,
): PagedResult<T> {
  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    hasMore: page * limit < total,
  };
}

async function favoriteIdsFor(
  viewerId: string,
  ids: Types.ObjectId[],
): Promise<Set<string>> {
  if (!viewerId || !Types.ObjectId.isValid(viewerId) || ids.length === 0) {
    return new Set<string>();
  }
  const docs = await Favorite.find({
    user: viewerId,
    property: { $in: ids },
  })
    .select("property")
    .lean();
  return new Set(docs.map((doc) => doc.property.toString()));
}

export function buildPropertyFilter(filters: SearchFilters) {
  const filter: Record<string, unknown> = {};

  if (filters.city) {
    filter.city = new RegExp(`^${escapeRegex(filters.city)}$`, "i");
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const price: Record<string, number> = {};
    if (filters.minPrice !== undefined) price.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) price.$lte = filters.maxPrice;
    filter.price = price;
  }
  if (filters.beds !== undefined) filter.beds = { $gte: filters.beds };
  if (filters.baths !== undefined) filter.baths = { $gte: filters.baths };
  if (filters.type) filter.type = filters.type;
  if (filters.status) filter.status = filters.status;
  if (filters.q) filter.$text = { $search: filters.q };
  if (filters.agentId) filter.agent = filters.agentId;

  return filter;
}

export async function getProperties(
  filters: PropertyFilters,
  viewerId: string,
): Promise<PagedResult<PropertyDTO>> {
  const page = filters.page;
  const limit = filters.limit;
  const filter = buildPropertyFilter(filters);
  const sort: Record<string, 1 | -1> =
    filters.sort === "price-asc"
      ? { price: 1 }
      : filters.sort === "price-desc"
        ? { price: -1 }
        : { createdAt: -1 };

  const [total, docs] = await Promise.all([
    Property.countDocuments(filter),
    Property.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("agent", "name avatarUrl agency")
      .lean(),
  ]);

  const leanDocs = docs as unknown as LeanProperty[];
  const favorited = await favoriteIdsFor(
    viewerId,
    leanDocs.map((doc) => doc._id),
  );

  return paged(
    leanDocs.map((doc) => toProperty(doc, favorited.has(doc._id.toString()))),
    page,
    limit,
    total,
  );
}

export async function getUserById(id: string): Promise<UserDTO | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  const doc = (await User.findById(id)
    .select("name email role phone agency bio avatarUrl createdAt")
    .lean()) as unknown as (LeanUser & { email: string; phone?: string; createdAt: Date }) | null;
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: (doc as unknown as { role: UserRole }).role ?? "buyer",
    phone: doc.phone ?? "",
    agency: doc.agency ?? "",
    bio: doc.bio ?? "",
    avatarUrl: doc.avatarUrl ?? "",
    joinedAt: doc.createdAt.toISOString(),
  };
}

export async function getPropertyById(
  id: string,
  viewerId: string,
): Promise<PropertyDTO | null> {
  const doc = (await Property.findById(id)
    .populate("agent", "name avatarUrl agency")
    .lean()) as unknown as LeanProperty | null;
  if (!doc) return null;

  const favorited = await favoriteIdsFor(viewerId, [doc._id]);
  return toProperty(doc, favorited.has(doc._id.toString()));
}

export async function getPropertiesByAgent(
  agentId: string,
  viewerId: string,
  limit = 6,
): Promise<PropertyDTO[]> {
  const result = await getProperties(
    { page: 1, limit, sort: "newest", agentId },
    viewerId,
  );
  return result.items;
}

export async function getAgents(
  page: number,
  limit: number,
  q?: string,
): Promise<PagedResult<AgentDTO>> {
  const filter: Record<string, unknown> = { role: "agent" };
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: regex }, { agency: regex }, { bio: regex }];
  }

  const [total, docs] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter)
      .select("name avatarUrl agency bio")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  const leanDocs = docs as unknown as LeanUser[];
  const counts = await Promise.all(
    leanDocs.map((doc) => Property.countDocuments({ agent: doc._id })),
  );

  return paged(
    leanDocs.map<AgentDTO>((doc, index) => ({
      id: doc._id.toString(),
      name: doc.name,
      avatarUrl: doc.avatarUrl ?? "",
      agency: doc.agency ?? "",
      bio: doc.bio ?? "",
      listingsCount: counts[index],
    })),
    page,
    limit,
    total,
  );
}

export async function getAgentById(id: string): Promise<AgentDTO | null> {
  const doc = (await User.findOne({ _id: id, role: "agent" })
    .select("name avatarUrl agency bio")
    .lean()) as unknown as LeanUser | null;
  if (!doc) return null;
  const listingsCount = await Property.countDocuments({ agent: doc._id });
  return {
    id: doc._id.toString(),
    name: doc.name,
    avatarUrl: doc.avatarUrl ?? "",
    agency: doc.agency ?? "",
    bio: doc.bio ?? "",
    listingsCount,
  };
}

export async function getFavorites(
  userId: string,
  page: number,
  limit: number,
): Promise<PagedResult<PropertyDTO>> {
  const [total, docs] = await Promise.all([
    Favorite.countDocuments({ user: userId }),
    Favorite.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate({
        path: "property",
        populate: { path: "agent", select: "name avatarUrl agency" },
      })
      .lean(),
  ]);

  const leanDocs = docs as unknown as LeanFavorite[];
  const properties = leanDocs
    .filter((doc) => doc.property !== null)
    .map((doc) => toProperty(doc.property as LeanProperty, true));

  return paged(properties, page, limit, total);
}

export async function getSavedSearches(
  userId: string,
): Promise<SavedSearchDTO[]> {
  const docs = (await SavedSearch.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()) as unknown as LeanSavedSearch[];

  return docs.map((doc) => ({
    id: doc._id.toString(),
    name: doc.name,
    filters: doc.filters ?? {},
    createdAt: doc.createdAt.toISOString(),
  }));
}

export async function getInquiries(options: {
  userId: string;
  role: UserRole;
  status?: InquiryStatus;
  page: number;
  limit: number;
}): Promise<PagedResult<InquiryDTO>> {
  const filter: Record<string, unknown> =
    options.role === "agent"
      ? { agent: options.userId }
      : { buyer: options.userId };
  if (options.status) filter.status = options.status;

  const [total, docs] = await Promise.all([
    Inquiry.countDocuments(filter),
    Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit)
      .populate("property", "title imageUrls")
      .populate("buyer", "name email avatarUrl")
      .populate("agent", "name")
      .lean(),
  ]);

  return paged(
    (docs as unknown as LeanInquiry[]).map(toInquiry),
    options.page,
    options.limit,
    total,
  );
}

export async function getInquiryById(id: string): Promise<InquiryDTO | null> {
  const doc = (await Inquiry.findById(id)
    .populate("property", "title imageUrls")
    .populate("buyer", "name email avatarUrl")
    .populate("agent", "name")
    .lean()) as unknown as LeanInquiry | null;
  return doc ? toInquiry(doc) : null;
}

export async function getDashboard(
  userId: string,
  role: UserRole,
): Promise<DashboardDTO> {
  if (role === "agent") {
    const listings = await getPropertiesByAgent(userId, userId, 5);
    const [listingCount, newCount, repliedCount, closedCount, inquiries] =
      await Promise.all([
        Property.countDocuments({ agent: userId }),
        Inquiry.countDocuments({ agent: userId, status: "new" }),
        Inquiry.countDocuments({ agent: userId, status: "replied" }),
        Inquiry.countDocuments({ agent: userId, status: "closed" }),
        getInquiries({ userId, role, page: 1, limit: 5 }),
      ]);
    return {
      role,
      stats: [
        { label: "Active listings", value: listingCount },
        { label: "New inquiries", value: newCount },
        { label: "Replied", value: repliedCount },
        { label: "Closed", value: closedCount },
      ],
      recent: inquiries.items,
      listings,
    };
  }

  const [favoritesCount, savedCount, inquiryCount, repliesCount, inquiries] =
    await Promise.all([
      Favorite.countDocuments({ user: userId }),
      SavedSearch.countDocuments({ user: userId }),
      Inquiry.countDocuments({ buyer: userId }),
      Inquiry.countDocuments({ buyer: userId, status: "replied" }),
      getInquiries({ userId, role, page: 1, limit: 5 }),
    ]);

  const featured = await getProperties(
    { page: 1, limit: 3, sort: "newest", status: "for-sale" },
    userId,
  );

  return {
    role,
    stats: [
      { label: "Saved homes", value: favoritesCount },
      { label: "Saved searches", value: savedCount },
      { label: "Inquiries sent", value: inquiryCount },
      { label: "Agent replies", value: repliesCount },
    ],
    recent: inquiries.items,
    listings: featured.items,
  };
}
