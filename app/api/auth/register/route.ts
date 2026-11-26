import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { fail, handleError, isDuplicateKeyError, ok, readJson } from "@/lib/api";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = registerSchema.parse(await readJson(request));
    await connectDB();

    if (await User.exists({ email: body.email })) {
      return fail("An account with that email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = await User.create({
      name: body.name,
      email: body.email,
      password: passwordHash,
      role: body.role,
      phone: body.phone,
      agency: body.agency,
    });

    const token = await signSession({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions());

    return ok(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          agency: user.agency,
          bio: user.bio,
          avatarUrl: user.avatarUrl,
          joinedAt: user.createdAt.toISOString(),
        },
      },
      201,
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return fail("An account with that email already exists", 409);
    }
    return handleError(error);
  }
}
