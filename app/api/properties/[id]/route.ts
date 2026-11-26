import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getPropertyById } from "@/lib/queries";
import { Favorite } from "@/models/Favorite";
import { Inquiry } from "@/models/Inquiry";
import { Property } from "@/models/Property";
import { User } from "@/models/User";
import { objectIdSchema, propertyUpdateSchema } from "@/lib/validation";

type Context = RouteContext<"/api/properties/[id]">;

const paramsSchema = z.object({ id: objectIdSchema });

async function authorizeAgent(id: string) {
  const session = await getSession();
  if (!session) return { error: fail("You must be signed in", 401) };
  if (session.role !== "agent") {
    return { error: fail("Only agents can manage listings", 403) };
  }
  await connectDB();

  const agent = await User.findById(session.userId).select("role").lean();
  if (!agent || agent.role !== "agent") {
    return { error: fail("Only agents can manage listings", 403) };
  }

  const property = await Property.findById(id).select("agent").lean();
  if (!property) return { error: fail("Property not found", 404) };
  if (property.agent.toString() !== session.userId) {
    return { error: fail("You can only manage your own listings", 403) };
  }

  return { userId: session.userId };
}

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = paramsSchema.parse(await context.params);
    const session = await getSession();
    await connectDB();

    const exists = await Property.exists({ _id: id });
    if (!exists) return fail("Property not found", 404);

    await Property.updateOne({ _id: id }, { $inc: { viewsCount: 1 } });
    return ok({
      property: await getPropertyById(id, session?.userId ?? ""),
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = paramsSchema.parse(await context.params);
    const auth = await authorizeAgent(id);
    if (auth.error) return auth.error;

    const body = propertyUpdateSchema.parse(await readJson(request));
    const $set: Record<string, unknown> = { ...body };
    const $unset: Record<string, 1> = {};
    delete $set.latitude;
    delete $set.longitude;
    if (body.latitude !== undefined) {
      if (body.latitude === null) $unset.latitude = 1;
      else $set.latitude = body.latitude;
    }
    if (body.longitude !== undefined) {
      if (body.longitude === null) $unset.longitude = 1;
      else $set.longitude = body.longitude;
    }

    const update: Record<string, unknown> = {};
    if (Object.keys($set).length) update.$set = $set;
    if (Object.keys($unset).length) update.$unset = $unset;

    await Property.updateOne({ _id: id }, update, { runValidators: true });
    return ok({ property: await getPropertyById(id, auth.userId) });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const { id } = paramsSchema.parse(await context.params);
    const auth = await authorizeAgent(id);
    if (auth.error) return auth.error;

    await Promise.all([
      Favorite.deleteMany({ property: id }),
      Inquiry.deleteMany({ property: id }),
    ]);
    await Property.deleteOne({ _id: id });
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
