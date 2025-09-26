import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";
import { db } from "@/db";

export async function GET(request: NextRequest) {
  try {
    console.log("Session endpoint called");
    const session = await auth.api.getSession({
      headers: request.headers
    });

    console.log("Session result:", session ? "Found" : "Not found");

    if (!session) {
      return NextResponse.json({ user: null });
    }

    // Get the user with role from database with retry logic
    let currentUser = null;
    const maxRetries = 3;
    let retryCount = 0;

    while (retryCount < maxRetries && !currentUser) {
      try {
        currentUser = await db.query.user.findFirst({
          where: eq(user.id, session.user.id),
        });
        break; // Success, exit retry loop
      } catch (dbError: any) {
        console.error(`Database query attempt ${retryCount + 1} failed:`, dbError.message);
        retryCount++;

        if (retryCount < maxRetries) {
          // Wait before retrying (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
        }
      }
    }

    if (!currentUser) {
      console.log("User not found in database:", session.user.id);
      return NextResponse.json({ user: null });
    }

    // Merge the session user with database role
    const sessionWithRole = {
      ...session,
      user: {
        ...session.user,
        role: currentUser.role
      }
    };

    console.log("Session with role:", sessionWithRole.user.email, sessionWithRole.user.role);

    return NextResponse.json(sessionWithRole);
  } catch (error: any) {
    console.error("Session error:", error);

    // Handle database connection errors specifically
    if (error.message?.includes('too many clients') || error.code === '53300') {
      return NextResponse.json({
        user: null,
        error: "Database connection limit reached. Please try again in a moment."
      }, { status: 503 });
    }

    return NextResponse.json({ user: null });
  }
}
