import { NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Represents a Jwt payload.
 * @deprecated
 */
interface JwtPayload {
  id: string;
  iat?: number;
  exp?: number;
}

export const getDataFromToken = async (request: NextRequest): Promise<string> => {
  try {
    // Retrieve the token from the cookies
    const token = request.cookies.get("token")?.value || "";
    if (!token) {
      throw new Error("Unauthorized: Missing token");
    }

    const secret = new TextEncoder().encode(process.env.TOKEN_SECRET!);
    if (!secret) {
      throw new Error("Server error: Missing JWT secret");
    }

    // ✅ Verify with a typed payload instead of `any`
    const { payload }: any = await jwtVerify(token, secret);

    if (!payload.id) {
      throw new Error("Unauthorized: Invalid token payload");
    }

    return payload.id;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("Unknown authentication error");
  }
};
