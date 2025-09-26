import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { student, course, studentCourse } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    // Get the current session
    const session = await auth.api.getSession({
      headers: request.headers
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { courseId } = body;

    console.log('Withdrawal attempt:', { courseId, userEmail: session.user.email });

    if (!courseId) {
      console.log('Missing courseId in request body');
      return NextResponse.json({ error: "Course ID is required" }, { status: 400 });
    }

    // Get the student record for this user
    let studentRecord;
    try {
      studentRecord = await db.query.student.findFirst({
        where: eq(student.email, session.user.email)
      });
      console.log('Student record found:', studentRecord ? 'Yes' : 'No');
    } catch (error) {
      console.error('Error fetching student record:', error);
      return NextResponse.json({
        error: "Database error while fetching student record",
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }

    if (!studentRecord) {
      console.log('No student record found for email:', session.user.email);
      return NextResponse.json({
        error: "Student not found",
        email: session.user.email
      }, { status: 404 });
    }

    // Check if student is enrolled in this course
    let enrollment;
    try {
      enrollment = await db.query.studentCourse.findFirst({
        where: and(
          eq(studentCourse.courseId, courseId),
          eq(studentCourse.studentId, studentRecord.id)
        )
      });
      console.log('Enrollment record found:', enrollment ? 'Yes' : 'No');
    } catch (error) {
      console.error('Error checking enrollment:', error);
      return NextResponse.json({
        error: "Database error while checking enrollment",
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }

    if (!enrollment) {
      console.log('Student not enrolled in course:', courseId);
      return NextResponse.json({
        error: "Not enrolled in this course",
        courseId: courseId
      }, { status: 400 });
    }

    if (enrollment.status === 'Dropped') {
      console.log('Student already withdrawn from course');
      return NextResponse.json({
        error: "Already withdrawn from this course",
        enrollmentStatus: enrollment.status,
        message: "Course is already in available courses"
      }, { status: 400 });
    }

    // Update enrollment status to dropped
    try {
      await db.update(studentCourse)
        .set({ status: 'Dropped' })
        .where(eq(studentCourse.id, enrollment.id));
      console.log('Enrollment status updated to Dropped');
    } catch (error) {
      console.error('Error updating enrollment status:', error);
      return NextResponse.json({
        error: "Database error while updating enrollment status",
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }

    // Update course current students count (decrease by 1)
    try {
      const courseRecord = await db.query.course.findFirst({
        where: eq(course.id, courseId)
      });

      console.log('Course record found for student count update:', courseRecord ? 'Yes' : 'No');

      if (courseRecord && courseRecord.currentStudents > 0) {
        await db.update(course)
          .set({ currentStudents: courseRecord.currentStudents - 1 })
          .where(eq(course.id, courseId));
        console.log('Course student count updated successfully');
      } else {
        console.log('Course not found or no students to decrease');
      }
    } catch (error) {
      console.error('Error updating course student count:', error);
      // Note: This is not a critical error since the withdrawal was successful
      // The student count might be off by 1, but the withdrawal is valid
    }

    return NextResponse.json({
      success: true,
      message: "Successfully withdrawn from course"
    });
  } catch (error) {
    console.error("Course withdrawal error:", error);
    console.error("Error details:", {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });

    return NextResponse.json({
      success: false,
      error: "Failed to withdraw from course",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
