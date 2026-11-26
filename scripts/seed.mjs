import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/zillow_ref";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    password: { type: String, select: false },
    role: { type: String, enum: ["buyer", "agent"], default: "buyer", index: true },
    phone: String,
    agency: String,
    bio: String,
    avatarUrl: String,
  },
  { timestamps: true },
);

const propertySchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    address: String,
    city: String,
    state: String,
    zip: String,
    price: Number,
    beds: Number,
    baths: Number,
    sqft: Number,
    type: String,
    status: String,
    imageUrls: [String],
    latitude: Number,
    longitude: Number,
    agent: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    viewsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
propertySchema.index({ status: 1, price: 1 });
propertySchema.index({ city: 1, status: 1 });
propertySchema.index({ type: 1, status: 1 });
propertySchema.index({ agent: 1, createdAt: -1 });
propertySchema.index({ price: -1 });
propertySchema.index({ createdAt: -1 });
propertySchema.index({ title: "text", address: "text", city: "text", description: "text" });

const favoriteSchema = new mongoose.Schema(
  { user: mongoose.Schema.Types.ObjectId, property: mongoose.Schema.Types.ObjectId },
  { timestamps: true },
);
favoriteSchema.index({ user: 1, property: 1 }, { unique: true });
favoriteSchema.index({ user: 1, createdAt: -1 });

const savedSearchSchema = new mongoose.Schema(
  { user: mongoose.Schema.Types.ObjectId, name: String, filters: Object },
  { timestamps: true },
);
savedSearchSchema.index({ user: 1, createdAt: -1 });

const inquirySchema = new mongoose.Schema(
  {
    property: mongoose.Schema.Types.ObjectId,
    buyer: mongoose.Schema.Types.ObjectId,
    agent: mongoose.Schema.Types.ObjectId,
    message: String,
    reply: String,
    status: { type: String, enum: ["new", "replied", "closed"], default: "new" },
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

const User = mongoose.model("User", userSchema);
const Property = mongoose.model("Property", propertySchema);
const Favorite = mongoose.model("Favorite", favoriteSchema);
const SavedSearch = mongoose.model("SavedSearch", savedSearchSchema);
const Inquiry = mongoose.model("Inquiry", inquirySchema);

const people = [
  {
    email: "agent@example.com",
    name: "Dana Brooks",
    role: "agent",
    phone: "(512) 555-0101",
    agency: "Northstar Realty",
    bio: "Fifteen years helping families find their place across Central Texas. I treat every search like it is my own.",
  },
  {
    email: "agent2@example.com",
    name: "Marcus Hale",
    role: "agent",
    phone: "(303) 555-0142",
    agency: "Cedar & Co. Realty",
    bio: "Local specialist in mountain and urban homes. Straight advice, clear numbers, zero pressure.",
  },
  { email: "buyer@example.com", name: "Avery Chen", role: "buyer", agency: "", bio: "" },
  { email: "buyer2@example.com", name: "Jordan Patel", role: "buyer", agency: "", bio: "" },
  { email: "buyer3@example.com", name: "Riley Nguyen", role: "buyer", agency: "", bio: "" },
];

const homes = [
  {
    title: "Modern Hill Country Retreat",
    city: "Austin", state: "TX", zip: "78704", price: 895000,
    beds: 4, baths: 3, sqft: 2650, type: "house", status: "for-sale",
    address: "1420 Ridgeview Drive", agent: 0, imageUrls: ["/homes/home-1.svg", "/homes/home-2.svg"],
    latitude: 30.2489, longitude: -97.7547, viewsCount: 142,
    description: "Sunlit modern home with an open floor plan, quartz counters, and a shaded backyard made for weekend gatherings. Minutes from downtown yet tucked into a quiet neighborhood.",
  },
  {
    title: "Downtown Loft with Skyline Views",
    city: "Austin", state: "TX", zip: "78701", price: 425000,
    beds: 1, baths: 1, sqft: 980, type: "apartment", status: "for-sale",
    address: "88 Congress Avenue, Unit 604", agent: 0, imageUrls: ["/homes/home-3.svg"],
    latitude: 30.2652, longitude: -97.7412, viewsCount: 88,
    description: "Floor-to-ceiling windows, concrete floors, and a rooftop terrace with skyline views. Walk everywhere the city has to offer.",
  },
  {
    title: "Craftsman Bungalow near Capitol",
    city: "Austin", state: "TX", zip: "78702", price: 640000,
    beds: 3, baths: 2, sqft: 1850, type: "house", status: "for-sale",
    address: "317 East 12th Street", agent: 1, imageUrls: ["/homes/home-4.svg"],
    latitude: 30.2731, longitude: -97.7331, viewsCount: 64,
    description: "Original 1920s character with a fully updated kitchen and a screened porch. A rare find this close to the Capitol.",
  },
  {
    title: "Riverside Condo",
    city: "Portland", state: "OR", zip: "97201", price: 389000,
    beds: 2, baths: 2, sqft: 1120, type: "condo", status: "for-sale",
    address: "455 SW Harbor Drive, Unit 210", agent: 0, imageUrls: ["/homes/home-5.svg"],
    latitude: 45.5076, longitude: -122.6776, viewsCount: 51,
    description: "Bright corner unit with a balcony overlooking the riverwalk. Secure parking and a well-run HOA.",
  },
  {
    title: "Alpine View Family Home",
    city: "Denver", state: "CO", zip: "80209", price: 1125000,
    beds: 5, baths: 4, sqft: 3400, type: "house", status: "for-sale",
    address: "2210 South Holly Street", agent: 1, imageUrls: ["/homes/home-6.svg", "/homes/home-1.svg"],
    latitude: 39.6922, longitude: -104.9576, viewsCount: 203,
    description: "Mountain views, a chef's kitchen, and a finished basement with a guest suite. Built for a growing family.",
  },
  {
    title: "Cozy Studio in Capitol Hill",
    city: "Denver", state: "CO", zip: "80203", price: 2150,
    beds: 0, baths: 1, sqft: 540, type: "apartment", status: "for-rent",
    address: "1100 East 13th Avenue, Unit 12", agent: 0, imageUrls: ["/homes/home-3.svg"],
    latitude: 39.7304, longitude: -104.9742, viewsCount: 37,
    description: "Furnished studio with great natural light in the heart of Capitol Hill. Utilities included, available now.",
  },
  {
    title: "Lakeview Townhome",
    city: "Seattle", state: "WA", zip: "98109", price: 735000,
    beds: 3, baths: 2.5, sqft: 1980, type: "condo", status: "for-sale",
    address: "240 Westlake Avenue North", agent: 0, imageUrls: ["/homes/home-2.svg"],
    latitude: 47.6264, longitude: -122.3411, viewsCount: 96,
    description: "Three-level townhome with a private roof deck and partial lake views. Steps from South Lake Union.",
  },
  {
    title: "Garden Cottage (Sold)",
    city: "Seattle", state: "WA", zip: "98105", price: 525000,
    beds: 2, baths: 1, sqft: 1240, type: "house", status: "sold",
    address: "4815 33rd Avenue Southwest", agent: 1, imageUrls: ["/homes/home-4.svg"],
    latitude: 47.5636, longitude: -122.3059, viewsCount: 174,
    description: "Charming cottage with a lush garden and detached studio. Recently sold — listed for reference.",
  },
  {
    title: "Spacious Suburban Home",
    city: "Portland", state: "OR", zip: "97229", price: 679000,
    beds: 4, baths: 3, sqft: 2800, type: "house", status: "for-sale",
    address: "15840 NW Birch Lane", agent: 1, imageUrls: ["/homes/home-6.svg"],
    latitude: 45.5489, longitude: -122.9021, viewsCount: 73,
    description: "Quiet cul-de-sac, large backyard, and top-rated schools. Fresh interior paint and new carpet throughout.",
  },
  {
    title: "Bright Starter Home",
    city: "Austin", state: "TX", zip: "78745", price: 310000,
    beds: 2, baths: 1, sqft: 1050, type: "house", status: "for-sale",
    address: "2304 West Gate Boulevard", agent: 0, imageUrls: ["/homes/home-5.svg"],
    description: "Affordable, move-in ready, and full of natural light. Map coordinates were not provided by the listing agent.",
    viewsCount: 28,
  },
  {
    title: "Luxury Penthouse",
    city: "Seattle", state: "WA", zip: "98101", price: 1850000,
    beds: 3, baths: 3, sqft: 2900, type: "condo", status: "for-sale",
    address: "909 Elliott Avenue, PH 2", agent: 0, imageUrls: ["/homes/home-1.svg", "/homes/home-2.svg"],
    latitude: 47.6141, longitude: -122.3502, viewsCount: 311,
    description: "Private elevator entry, sweeping water views, and a wraparound terrace. The city's finest address.",
  },
  {
    title: "Bright Duplex Near Transit",
    city: "Denver", state: "CO", zip: "80206", price: 2895,
    beds: 2, baths: 1, sqft: 1300, type: "apartment", status: "for-rent",
    address: "1842 East 17th Avenue", agent: 1, imageUrls: ["/homes/home-3.svg"],
    latitude: 39.7391, longitude: -104.9701, viewsCount: 42,
    description: "Half of a classic duplex with a fenced yard and garage parking. Two blocks from the light rail.",
  },
];

async function main() {
  await mongoose.connect(URI);
  await Promise.all([
    User.createIndexes(),
    Property.createIndexes(),
    Favorite.createIndexes(),
    SavedSearch.createIndexes(),
    Inquiry.createIndexes(),
  ]);

  await Promise.all([
    Inquiry.deleteMany({}),
    Favorite.deleteMany({}),
    SavedSearch.deleteMany({}),
    Property.deleteMany({}),
    User.deleteMany({}),
  ]);

  const password = await bcrypt.hash("password123", 12);
  const users = await User.create(people.map((person) => ({ ...person, password })));
  const [dana, marcus, avery, jordan, riley] = users;

  const properties = await Property.create(
    homes.map((home) => {
      const { agent, ...rest } = home;
      return { ...rest, agent: [dana, marcus][agent]._id };
    }),
  );

  await Favorite.create([
    { user: avery._id, property: properties[0]._id },
    { user: avery._id, property: properties[3]._id },
    { user: avery._id, property: properties[6]._id },
    { user: jordan._id, property: properties[0]._id },
    { user: jordan._id, property: properties[4]._id },
    { user: riley._id, property: properties[10]._id },
  ]);

  await SavedSearch.create([
    {
      user: avery._id,
      name: "Austin homes under 700k",
      filters: { city: "Austin", maxPrice: 700000, status: "for-sale", sort: "price-asc" },
    },
    {
      user: avery._id,
      name: "Two-bed rentals",
      filters: { beds: 2, status: "for-rent", sort: "newest" },
    },
  ]);

  await Inquiry.create([
    {
      property: properties[0]._id, buyer: avery._id, agent: dana._id,
      message: "Is this home still available for a private tour this weekend?",
    },
    {
      property: properties[3]._id, buyer: avery._id, agent: dana._id,
      message: "Does the condo include a dedicated parking spot?",
      reply: "Yes, space 210 is included with the unit.", status: "replied",
    },
    {
      property: properties[4]._id, buyer: jordan._id, agent: marcus._id,
      message: "We are relocating and would love more information about local schools.",
    },
    {
      property: properties[0]._id, buyer: jordan._id, agent: dana._id,
      message: "Can you share the HOA details for this property?",
      reply: "It is a voluntary HOA with no monthly dues.", status: "closed", active: false,
    },
    {
      property: properties[10]._id, buyer: riley._id, agent: dana._id,
      message: "Is the penthouse available for a December move-in date?",
    },
    {
      property: properties[6]._id, buyer: riley._id, agent: dana._id,
      message: "When is the next open house at this townhome?",
      reply: "Open house is Sunday from 1pm to 4pm.", status: "replied",
    },
    {
      property: properties[8]._id, buyer: avery._id, agent: marcus._id,
      message: "What is the exact lot size on this property?",
      reply: "It sits on a 0.25 acre lot.", status: "closed", active: false,
    },
  ]);

  console.log(
    `Seeded ${users.length} users, ${properties.length} properties, 6 favorites, 2 saved searches, 7 inquiries.`,
  );
  console.log("Demo agents: agent@example.com / agent2@example.com · Demo buyer: buyer@example.com · password: password123");
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
