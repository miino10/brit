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

    // If still not found, try to find any instructor and check if we need to create one
    if (!instructorRecord) {
      // Check if there's an instructor with the same name
      instructorRecord = await db.query.instructor.findFirst({
        where: eq(instructor.name, session.user.name)
      });
    }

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
    const instructorCourses = await db.select().from(course).where(eq(course.instructorId, instructorRecord.id));

    if (instructorCourses.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
        message: "No courses assigned yet"
      });
    }

    // Get all enrollments for this instructor's courses
    const enrollments = await db.select({
      studentId: studentCourse.studentId,
      courseId: studentCourse.courseId,
      enrolledAt: studentCourse.enrolledAt,
      status: studentCourse.status,
      studentName: student.name,
      studentEmail: student.email,
      studentPhone: student.phone,
      studentLevel: student.level,
      courseName: course.name,
      courseCategory: course.category
    })
    .from(studentCourse)
    .leftJoin(student, eq(studentCourse.studentId, student.id))
    .leftJoin(course, eq(studentCourse.courseId, course.id))
    .where(eq(course.instructorId, instructorRecord.id));

    // Group students by student ID to avoid duplicates
    const studentMap = new Map();
    for (const enrollment of enrollments) {
      if (!studentMap.has(enrollment.studentId)) {
        studentMap.set(enrollment.studentId, {
          id: enrollment.studentId,
          name: enrollment.studentName,
          email: enrollment.studentEmail,
          phone: enrollment.studentPhone,
          level: enrollment.studentLevel,
          courses: []
        });
      }
      studentMap.get(enrollment.studentId).courses.push({
        id: enrollment.courseId,
        name: enrollment.courseName,
        category: enrollment.courseCategory,
        enrolledAt: enrollment.enrolledAt,
        status: enrollment.status
      });
    }

    const students = Array.from(studentMap.values());

    return NextResponse.json({
      success: true,
      data: students,
      summary: {
        totalStudents: students.length,
        totalEnrollments: enrollments.length
      }
    });
  } catch (error) {
    console.error("Instructor students error:", error);
    return NextResponse.json({
      success: false,
      error: "Failed to fetch instructor's students"
    }, { status: 500 });
  }
}
