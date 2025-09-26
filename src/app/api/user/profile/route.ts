import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { eq } from "drizzle-orm";
import { student, instructor, user } from "@/db/schema";

// GET /api/user/profile - Fetch user profile data
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    });

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user from database
    const currentUser = await db.query.user.findFirst({
      where: eq(user.id, session.user.id),
    });

    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Get role-specific data
    let roleData = null;
    if (currentUser.role === 'student') {
      roleData = await db.query.student.findFirst({
        where: eq(student.userId, currentUser.id)
      });
    } else if (currentUser.role === 'instructor') {
      // Try to find instructor by email first, then by ID
      roleData = await db.query.instructor.findFirst({
        where: eq(instructor.email, currentUser.email)
      });

      if (!roleData) {
        roleData = await db.query.instructor.findFirst({
          where: eq(instructor.id, currentUser.id)
        });
      }

      // If still not found, create instructor record
      if (!roleData) {
        const newInstructor = {
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          phone: "+1 234 567 8901",
          specialization: "English Language Teaching",
          experienceYears: 1,
          bio: "English language instructor",
          image: null,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        try {
          await db.insert(instructor).values(newInstructor);
          roleData = newInstructor;
        } catch (error) {
          console.error("Error creating instructor record in profile API:", error);
          // Continue without roleData
        }
      }
    }

    const profile = {
      ...currentUser,
      emailVerified: true, // Always mark as verified
      createdAt: currentUser.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt: currentUser.updatedAt?.toISOString() || new Date().toISOString(),
      roleData: roleData ? {
        ...roleData,
        createdAt: (roleData as any).createdAt ? (roleData as any).createdAt.toISOString() : new Date().toISOString(),
        updatedAt: (roleData as any).updatedAt ? (roleData as any).updatedAt.toISOString() : new Date().toISOString()
      } : null
    };

    return NextResponse.json({
      success: true,
      profile
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/user/profile - Create sample profile data
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers
    });

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { userId, role } = body;

    if (!userId || !role) {
      return NextResponse.json(
        { success: false, error: 'User ID and role are required' },
        { status: 400 }
      );
    }

    // Create role-specific data if it doesn't exist
    let roleData = null;

    if (role === 'student') {
      roleData = await db.query.student.findFirst({
        where: eq(student.userId, userId)
      });

      if (!roleData) {
        const newStudent = {
          id: `student-${userId}`,
          name: session.user.name,
          email: session.user.email,
          phone: "+1 234 567 8901",
          level: "B2",
          userId: userId
        };

        await db.insert(student).values(newStudent);
        roleData = newStudent;
      }
    } else if (role === 'instructor') {
      roleData = await db.query.instructor.findFirst({
        where: eq(instructor.id, userId)
      });

      if (!roleData) {
        const newInstructor = {
          id: userId,
          name: session.user.name,
          email: session.user.email,
          phone: "+1 234 567 8901",
          specialization: "English Language Teaching",
          experienceYears: 5,
          bio: "Experienced English language instructor with 5 years of teaching experience.",
          image: null,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        await db.insert(instructor).values(newInstructor);
        roleData = newInstructor;
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Profile data created successfully',
      roleData
    });
  } catch (error) {
    console.error("Profile creation error:", error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
