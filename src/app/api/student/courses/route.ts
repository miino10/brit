import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { student, course, studentCourse } from "@/db/schema";
import { instructor } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";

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
          totalEnrollments: 0,
          activeEnrollments: 0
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
          totalEnrollments: 0,
          activeEnrollments: 0
        }
      });
    }

    // Get all enrollments for this student
    let enrollments;
    try {
      enrollments = await db.select({
        courseId: studentCourse.courseId,
        enrolledAt: studentCourse.enrolledAt,
        status: studentCourse.status,
        courseName: course.name,
        courseDescription: course.description,
        courseCategory: course.category,
        courseLevel: course.level,
        courseDuration: course.duration,
        courseSchedule: course.schedule,
        courseFee: course.fee,
        courseStatus: course.status,
        courseRoom: course.room,
        instructorId: course.instructorId
      })
      .from(studentCourse)
      .leftJoin(course, eq(studentCourse.courseId, course.id))
      .where(
        and(
          eq(studentCourse.studentId, studentRecord.id),
          eq(studentCourse.status, 'Active')
        )
      );
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      // If database error, return empty array instead of failing
      return NextResponse.json({
        success: true,
        data: [],
        summary: {
          totalEnrollments: 0,
          activeEnrollments: 0
        }
      });
    }

    // Get instructor information for each course
    let coursesWithInstructors;
    try {
      coursesWithInstructors = await Promise.all(
        enrollments.map(async (enrollment) => {
          let instructorInfo = null;
          try {
            if (enrollment.instructorId) {
              instructorInfo = await db.query.instructor.findFirst({
                where: eq(instructor.id, enrollment.instructorId as string)
              });
            }
          } catch (error) {
            console.warn(`Failed to fetch instructor for course ${enrollment.courseId}:`, error);
            // Continue without instructor info
          }

          return {
            id: enrollment.courseId,
            name: enrollment.courseName,
            description: enrollment.courseDescription,
            category: enrollment.courseCategory,
            level: enrollment.courseLevel,
            duration: enrollment.courseDuration,
            schedule: enrollment.courseSchedule,
            fee: enrollment.courseFee,
            status: enrollment.courseStatus,
            room: enrollment.courseRoom,
            enrollment: {
              enrolledAt: enrollment.enrolledAt,
              status: enrollment.status
            },
            instructor: instructorInfo ? {
              id: instructorInfo.id,
              name: instructorInfo.name,
              email: instructorInfo.email
            } : null
          };
        })
      );
    } catch (error) {
      console.error('Error processing courses with instructors:', error);
      // If processing fails, return empty array
      return NextResponse.json({
        success: true,
        data: [],
        summary: {
          totalEnrollments: 0,
          activeEnrollments: 0
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: coursesWithInstructors,
      summary: {
        totalEnrollments: enrollments.length,
        activeEnrollments: enrollments.filter(e => e.status === 'Active').length
      }
    });
  } catch (error) {
    console.error("Student courses error:", error);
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
          totalEnrollments: 0,
          activeEnrollments: 0
        }
      });
    }

    return NextResponse.json({
      success: false,
      error: "Failed to fetch student's courses",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
