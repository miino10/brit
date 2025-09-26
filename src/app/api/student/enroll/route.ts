import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { student, course, studentCourse } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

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

    console.log('Enrollment attempt:', { courseId, userEmail: session.user.email });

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

    // Check if student is actively enrolled in this course (not withdrawn)
    let existingActiveEnrollment;
    try {
      // First, check if there's a dropped enrollment that we can reactivate
      const droppedEnrollment = await db.query.studentCourse.findFirst({
        where: and(
          eq(studentCourse.courseId, courseId),
          eq(studentCourse.studentId, studentRecord.id),
          eq(studentCourse.status, 'Dropped')
        )
      });
      console.log('Dropped enrollment found:', droppedEnrollment ? 'Yes' : 'No');

      if (droppedEnrollment) {
        console.log('Found dropped enrollment, reactivating...');
        // If there's a dropped enrollment, reactivate it
        await db.update(studentCourse)
          .set({ status: 'Active' })
          .where(eq(studentCourse.id, droppedEnrollment.id));
        console.log('Reactivated dropped enrollment');
        return NextResponse.json({
          success: true,
          message: "Successfully reactivated enrollment in course",
          data: droppedEnrollment
        });
      }

      // Check if student is actively enrolled in this course
      existingActiveEnrollment = await db.query.studentCourse.findFirst({
        where: and(
          eq(studentCourse.courseId, courseId),
          eq(studentCourse.studentId, studentRecord.id),
          eq(studentCourse.status, 'Active')
        )
      });
      console.log('Active enrollment found:', existingActiveEnrollment ? 'Yes' : 'No');
    } catch (error) {
      console.error('Error checking existing enrollment:', error);
      return NextResponse.json({
        error: "Database error while checking enrollment",
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }

    if (existingActiveEnrollment) {
      console.log('Student already has active enrollment in course');
      return NextResponse.json({ error: "Already enrolled in this course" }, { status: 400 });
    }

    // Check if course exists and has available spots
    let courseRecord;
    try {
      courseRecord = await db.query.course.findFirst({
        where: eq(course.id, courseId)
      });
      console.log('Course record found:', courseRecord ? 'Yes' : 'No');
    } catch (error) {
      console.error('Error fetching course record:', error);
      return NextResponse.json({
        error: "Database error while fetching course",
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }

    if (!courseRecord) {
      console.log('Course not found:', courseId);
      return NextResponse.json({
        error: "Course not found",
        courseId: courseId
      }, { status: 404 });
    }

    if (courseRecord.status !== 'Active') {
      console.log('Course status is not Active:', courseRecord.status);
      return NextResponse.json({
        error: "Course is not available for enrollment",
        courseStatus: courseRecord.status
      }, { status: 400 });
    }

    if (courseRecord.currentStudents >= courseRecord.maxStudents) {
      console.log('Course is full:', { current: courseRecord.currentStudents, max: courseRecord.maxStudents });
      return NextResponse.json({
        error: "Course is full",
        currentStudents: courseRecord.currentStudents,
        maxStudents: courseRecord.maxStudents
      }, { status: 400 });
    }

    // Create enrollment record
    let newEnrollment;
    try {
      newEnrollment = await db.insert(studentCourse).values({
        id: randomUUID(),
        studentId: studentRecord.id,
        courseId: courseId,
        status: 'Active'
      }).returning();
      console.log('Enrollment created successfully');
    } catch (error) {
      console.error('Error creating enrollment:', error);
      return NextResponse.json({
        error: "Database error while creating enrollment",
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }

    // Update course current students count
    try {
      await db.update(course)
        .set({ currentStudents: courseRecord.currentStudents + 1 })
        .where(eq(course.id, courseId));
      console.log('Course student count updated successfully');
    } catch (error) {
      console.error('Error updating course student count:', error);
      // Note: This is not a critical error since the enrollment was already created
      // The student count might be off by 1, but the enrollment is valid
    }

    return NextResponse.json({
      success: true,
      message: "Successfully enrolled in course",
      data: newEnrollment[0]
    });
  } catch (error) {
    console.error("Course enrollment error:", error);
    console.error("Error details:", {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });

    return NextResponse.json({
      success: false,
      error: "Failed to enroll in course",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
