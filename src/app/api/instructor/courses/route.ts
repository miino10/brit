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
    let instructorRecord = await db.query.instructor.findFirst({
      where: eq(instructor.email, session.user.email)
    });

    // If not found by email, try by ID
    if (!instructorRecord) {
      instructorRecord = await db.query.instructor.findFirst({
        where: eq(instructor.id, session.user.id)
      });
    }

    if (!instructorRecord) {
      return NextResponse.json({
        error: "Instructor account not found",
        data: []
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
      totalEnrollments: enrollmentsByCourse[course.id]?.length || 0,
      fee: course.fee ? Number(course.fee) : 0,
      createdAt: course.createdAt ? course.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: course.updatedAt ? course.updatedAt.toISOString() : new Date().toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: coursesWithEnrollments
    });
  } catch (error) {
    console.error("Instructor courses error:", error);
    return NextResponse.json({
      success: false,
      error: "Failed to fetch instructor courses"
    }, { status: 500 });
  }
}
