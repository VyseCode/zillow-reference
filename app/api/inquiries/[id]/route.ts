import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getInquiryById } from "@/lib/queries";
import { Inquiry } from "@/models/Inquiry";
import { inquiryUpdateSchema, objectIdSchema } from "@/lib/validation";

const paramsSchema = z.object({ id: objectIdSchema });

type Context = RouteContext<"/api/inquiries/[id]">;

export async function GET(_request: Request, context: Context) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    await connectDB();

    const inquiry = await getInquiryById(id);
    if (!inquiry) return fail("Inquiry not found", 404);
    if (
      inquiry.buyer.id !== session.userId &&
      inquiry.agent.id !== session.userId
    ) {
      return fail("You are not a participant in this inquiry", 403);
    }

    return ok({ inquiry });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    const body = inquiryUpdateSchema.parse(await readJson(request));
    await connectDB();

    const inquiry = await Inquiry.findById(id).lean();
    if (!inquiry) return fail("Inquiry not found", 404);

    const isAgent = inquiry.agent.toString() === session.userId;
    const isBuyer = inquiry.buyer.toString() === session.userId;
    if (!isAgent && !isBuyer) {
      return fail("You are not a participant in this inquiry", 403);
    }
    if (inquiry.status === "closed") {
      return fail("This inquiry is closed", 409);
    }
    if (isBuyer && !isAgent && body.reply !== undefined) {
      return fail("Only the agent can reply to an inquiry", 403);
    }
    if (isBuyer && !isAgent && body.status === "replied") {
      return fail("Only the agent can mark an inquiry as replied", 403);
    }

    const $set: Record<string, unknown> = {};
    if (body.reply !== undefined) {
      $set.reply = body.reply;
      $set.status = "replied";
    }
    if (body.status !== undefined) {
      $set.status = body.status;
      $set.active = body.status === "closed" ? false : true;
    }

    await Inquiry.updateOne({ _id: id }, { $set });
    return ok({ inquiry: await getInquiryById(id) });
  } catch (error) {
    return handleError(error);
  }
}
