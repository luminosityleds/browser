import { NextRequest, NextResponse } from "next/server";

import { SignJWT } from "jose";
import User from "@/server/mongodb/models/accountSchema";
import bcryptjs from "bcryptjs";
import { connect } from "@/dbConfig";
import dotenv from "dotenv";

dotenv.config();

connect();
// Calls the connect function to establish a connection to the database.

export async function POST(request: NextRequest) {
  try {
    const reqBody = await request.json();
    const { email, password } = reqBody;

    //check if user exists
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { error: "User does not exist" },
        { status: 400 },
      );
    }

    //check if password is correct
    const validPassword = await bcryptjs.compare(password, user.password);
    if (!validPassword) {
      return NextResponse.json({ error: "Invalid password" }, { status: 400 });
    }

    //create token data
    // A JavaScript object (tokenData) is created to store essential user
    // information. In this case, it includes the user's unique identifier (id),
    // username, and email.

    const secret = new TextEncoder().encode(process.env.TOKEN_SECRET!);

    // Create a token with expiration of 1 day
    const token = await new SignJWT({
      id: user._id.toString(),
      username: user.name.toString(),
      email: user.email.toString(),
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1d")
      .sign(secret);

    // Create a JSON response indicating successful login
    const response = NextResponse.json({
      message: "Login successful",
      success: true,
    });

    // Set the token as an HTTP-only cookie
    response.cookies.set("token", token, {
      httpOnly: true,
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
