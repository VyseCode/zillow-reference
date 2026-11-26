import { getSession } from "@/lib/auth";
import { fail, handleError, isDuplicateKeyError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getInquiries, getInquiryById } from "@/lib/queries";
import { Inquiry } from "@/models/Inquiry";
import { Property } from "@/models/Property";
import { User } from "@/models/User";
import { inquiryCreateSchema, parseInquiryQuery } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { searchParams } = new URL(request.url);
    const query = parseInquiryQuery(searchParams);
    await connectDB();

    return ok(
      await getInquiries({
        userId: session.userId,
        role: session.role,
        status: query.status,
        page: query.page,
        limit: query.limit,
      }),
    );
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const body = inquiryCreateSchema.parse(await readJson(request));
    await connectDB();

    const user = await User.findById(session.userId).select("role").lean();
    if (!user || user.role !== "buyer") {
      return fail("Only buyers can send inquiries", 403);
    }

    const property = await Property.findById(body.propertyId)
      .select("status agent")
      .lean();
    if (!property) return fail("Property not found", 404);
    if (property.status === "sold") {
      return fail("This property is no longer available for inquiries", 409);
    }

    if (
      await Inquiry.exists({
        property: body.propertyId,
        buyer: session.userId,
        active: true,
      })
    ) {
      return fail("You already have an active inquiry for this property", 409);
    }

    const inquiry = await Inquiry.create({
      property: body.propertyId,
      buyer: session.userId,
      agent: property.agent,
      message: body.message,
    });

    return ok({ inquiry: await getInquiryById(inquiry._id.toString()) }, 201);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return fail("You already have an active inquiry for this property", 409);
    }
    return handleError(error);
  }
}
