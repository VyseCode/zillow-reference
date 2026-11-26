export type UserRole = "buyer" | "agent";
export type PropertyType = "house" | "apartment" | "condo";
export type PropertyStatus = "for-sale" | "for-rent" | "sold";
export type InquiryStatus = "new" | "replied" | "closed";
export type SortOption = "newest" | "price-asc" | "price-desc";

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  agency: string;
  bio: string;
  avatarUrl: string;
  joinedAt: string;
}

export interface AgentDTO {
  id: string;
  name: string;
  avatarUrl: string;
  agency: string;
  bio: string;
  listingsCount: number;
}

export interface PropertyAuthorDTO {
  id: string;
  name: string;
  avatarUrl: string;
  agency: string;
}

export interface PropertyDTO {
  id: string;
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
  latitude: number | null;
  longitude: number | null;
  viewsCount: number;
  favoritedByMe: boolean;
  createdAt: string;
  updatedAt: string;
  agent: PropertyAuthorDTO;
}

export interface InquiryDTO {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  buyer: { id: string; name: string; email: string; avatarUrl: string };
  agent: { id: string; name: string };
  message: string;
  reply: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FavoriteDTO {
  id: string;
  createdAt: string;
  property: PropertyDTO;
}

export interface SearchFilters {
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  baths?: number;
  type?: PropertyType;
  status?: PropertyStatus;
  sort?: SortOption;
  q?: string;
  agentId?: string;
}

export interface SavedSearchDTO {
  id: string;
  name: string;
  filters: SearchFilters;
  createdAt: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface DashboardDTO {
  role: UserRole;
  stats: Array<{ label: string; value: number }>;
  recent: InquiryDTO[];
  listings: PropertyDTO[];
}
