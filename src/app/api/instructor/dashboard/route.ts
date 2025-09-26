import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { instructor, course, studentCourse, student } from "@/db/schema";
import { eq } from "drizzle-orm";
import { db } from "@/db";

export async function GET(request: NextRequest) {
  try {
    // Get the current session
    const session = await auth.api.getSession({
      headers: request.headers
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the instructor record for this user
    // Try to find by email first, then by ID as fallback
    let instructorRecord = await db.query.instructor.findFirst({
      where: eq(instructor.email, session.user.email)
    });

    // If not found by email, try by ID
    if (!instructorRecord) {
      instructorRecord = await db.query.instructor.findFirst({
        where: eq(instructor.id, session.user.id)
      });
    }

    // If still not found, try to find any instructor and check if we need to create one
    if (!instructorRecord) {
      const allInstructors = await db.select().from(instructor);
      console.log("All instructors in database:", allInstructors);
      console.log("Looking for instructor with email:", session.user.email);

      // Check if there's an instructor with the same name
      instructorRecord = await db.query.instructor.findFirst({
        where: eq(instructor.name, session.user.name)
      });
    }

    console.log("Session user:", session.user);
    console.log("Found instructor in database:", instructorRecord);

    // Ensure instructorRecord is not null at this point
    if (!instructorRecord) {
      return NextResponse.json({
        error: "Instructor account not found. Please contact admin to set up your account.",
        details: {
          userId: session.user.id,
          userEmail: session.user.email,
          userName: session.user.name
        }
      }, { status: 404 });
    }

    // Get all courses taught by this instructor
    const courses = await db.select({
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
    }).from(course).where(eq(course.instructorId, instructorRecord.id));

    // Get enrollment data for these courses
    const courseIds = courses.map(c => c.id);
    let allEnrollments: { courseId: string; studentId: string; enrolledAt: Date; status: string; studentName: string | null; studentEmail: string | null }[] = [];

    if (courseIds.length > 0) {
      allEnrollments = await db.select({
        courseId: studentCourse.courseId,
        studentId: studentCourse.studentId,
        enrolledAt: studentCourse.enrolledAt,
        status: studentCourse.status,
        studentName: student.name,
        studentEmail: student.email
      })
      .from(studentCourse)
      .leftJoin(student, eq(studentCourse.studentId, student.id))
      .where(courseIds.length > 0 ? undefined : undefined);

      // Filter enrollments to only include courses taught by this instructor
      allEnrollments = allEnrollments.filter(e => courseIds.includes(e.courseId));
    }

    // Group enrollments by course
    const enrollmentsByCourse: Record<string, typeof allEnrollments> = {};
    for (const enrollment of allEnrollments) {
      if (!enrollmentsByCourse[enrollment.courseId]) {
        enrollmentsByCourse[enrollment.courseId] = [];
      }
      enrollmentsByCourse[enrollment.courseId].push(enrollment);
    }

    // Add enrollment data to courses
    const coursesWithEnrollments = courses.map(course => ({
      ...course,
      enrollments: enrollmentsByCourse[course.id] || [],
      totalEnrollments: enrollmentsByCourse[course.id]?.length || 0
    }));

    // Calculate summary statistics
    const totalCourses = courses.length;
    const totalStudents = Object.values(enrollmentsByCourse).reduce((sum, enrollments) => sum + enrollments.length, 0);
    const activeCourses = courses.filter(c => c.status === 'Active').length;

    return NextResponse.json({
      success: true,
      data: {
        instructor: {
          id: instructorRecord.id,
          name: instructorRecord.name,
          email: instructorRecord.email,
          specialization: instructorRecord.specialization,
          experienceYears: instructorRecord.experienceYears
        },
        summary: {
          totalCourses,
          totalStudents,
          activeCourses
        },
        courses: coursesWithEnrollments
      }
    });
  } catch (error) {
    console.error("Instructor dashboard error:", error);
    return NextResponse.json({
      success: false,
      error: "Failed to fetch instructor dashboard data"
    }, { status: 500 });
  }
}
