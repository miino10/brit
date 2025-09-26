import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { student, course, studentCourse, instructor } from "@/db/schema";
import { eq, notInArray, and, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    // Get the current session
    const session = await auth.api.getSession({
      headers: request.headers
    });

    if (!session) {
      // Return empty courses list for unauthenticated users
      return NextResponse.json({
        success: true,
        data: [],
        summary: {
          totalAvailable: 0
        }
      });
    }

    // Get the student record for this user
    let studentRecord;
    try {
      studentRecord = await db.query.student.findFirst({
        where: eq(student.email, session.user.email)
      });
    } catch (error) {
      console.error('Error fetching student record:', error);
      return NextResponse.json({
        error: "Database error while fetching student record",
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }

    if (!studentRecord) {
      // Return empty courses list when no student record exists
      return NextResponse.json({
        success: true,
        data: [],
        summary: {
          totalAvailable: 0
        }
      });
    }

    // Get courses the student is actively enrolled in (exclude withdrawn/dropped)
    let activeEnrolledCourseIds: any[] = [];
    let activeEnrolledIds: string[] = [];
    try {
      activeEnrolledCourseIds = await db.select({
        courseId: studentCourse.courseId
      })
      .from(studentCourse)
      .where(
        and(
          eq(studentCourse.studentId, studentRecord.id),
          eq(studentCourse.status, 'Active')
        )
      );

      activeEnrolledIds = activeEnrolledCourseIds.map(ec => ec.courseId);
      console.log('Found active enrolled courses:', activeEnrolledIds);
    } catch (error) {
      console.warn('Error fetching active enrolled courses (continuing with empty list):', error);
      // Continue with empty list - student might not be enrolled in any courses
    }

    // Get all active courses first
    let allActiveCourses: any[] = [];
    try {
      allActiveCourses = await db.select({
        id: course.id,
        name: course.name,
        description: course.description,
        category: course.category,
        level: course.level,
        duration: course.duration,
        schedule: course.schedule,
        fee: course.fee,
        maxStudents: course.maxStudents,
        currentStudents: course.currentStudents,
        status: course.status,
        room: course.room,
        instructorId: course.instructorId,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt
      })
      .from(course)
      .where(eq(course.status, 'Active'));
    } catch (error) {
      console.error('Error fetching active courses:', error);
      // If database error, return empty array instead of failing
      return NextResponse.json({
        success: true,
        data: [],
        summary: {
          totalAvailable: 0
        }
      });
    }

    // Filter out actively enrolled courses manually (include withdrawn courses)
    const availableCourses = activeEnrolledIds.length > 0
      ? allActiveCourses.filter(course => !activeEnrolledIds.includes(course.id))
      : allActiveCourses;

    // Get instructor information for each course
    const coursesWithInstructors = [];
    for (const course of availableCourses) {
      let instructorInfo = null;
      try {
        if (course.instructorId) {
          instructorInfo = await db.query.instructor.findFirst({
            where: eq(instructor.id, course.instructorId as string)
          });
        }
      } catch (error) {
        console.warn(`Failed to fetch instructor for course ${course.id}:`, error);
        // Continue without instructor info
      }

      coursesWithInstructors.push({
        id: course.id,
        name: course.name,
        description: course.description,
        category: course.category,
        level: course.level,
        duration: course.duration,
        schedule: course.schedule,
        fee: course.fee,
        maxStudents: course.maxStudents,
        currentStudents: course.currentStudents,
        status: course.status,
        room: course.room,
        instructor: instructorInfo ? {
          id: instructorInfo.id,
          name: instructorInfo.name,
          email: instructorInfo.email,
          specialization: instructorInfo.specialization
        } : null
      });
    }

    return NextResponse.json({
      success: true,
      data: coursesWithInstructors,
      summary: {
        totalAvailable: availableCourses.length
      }
    });
    } catch (error) {
    console.error("Available courses error:", error);
    console.error("Error details:", {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });

    // If it's a student not found error, return empty array instead of error
    if (error instanceof Error && error.message.includes('Student not found')) {
      console.log('No student record found, returning empty courses list');
      return NextResponse.json({
        success: true,
        data: [],
        summary: {
          totalAvailable: 0
        }
      });
    }

    return NextResponse.json({
      success: false,
      error: "Failed to fetch available courses",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
