import { studentCourse, course, instructor, student } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { randomUUID } from "crypto"
import { NextResponse } from "next/server"
import { db } from "@/db"

// GET /api/student-enrollments - Get all student enrollments with course and instructor details
export async function GET() {
    try {
        const enrollments = await db.select()
            .from(studentCourse)
            .leftJoin(course, eq(studentCourse.courseId, course.id))
            .leftJoin(instructor, eq(course.instructorId, instructor.id))
            .leftJoin(student, eq(studentCourse.studentId, student.id))
            .orderBy(desc(studentCourse.enrolledAt))

        const formattedEnrollments = enrollments.map(row => ({
            id: row.student_course!.id,
            studentId: row.student_course!.studentId,
            courseId: row.student_course!.courseId,
            enrolledAt: row.student_course!.enrolledAt.toISOString(),
            status: row.student_course!.status,
            createdAt: row.student_course!.createdAt.toISOString(),
            updatedAt: row.student_course!.updatedAt.toISOString(),
            course: {
                id: row.course!.id,
                name: row.course!.name,
                description: row.course!.description,
                category: row.course!.category,
                level: row.course!.level,
                duration: row.course!.duration,
                schedule: row.course!.schedule,
                fee: row.course!.fee ? Number(row.course!.fee) : 0,
                maxStudents: row.course!.maxStudents,
                currentStudents: row.course!.currentStudents,
                status: row.course!.status,
                room: row.course!.room,
                instructorId: row.course!.instructorId,
                instructor: row.instructor,
                createdAt: row.course!.createdAt.toISOString(),
                updatedAt: row.course!.updatedAt.toISOString(),
            },
            student: {
                id: row.student!.id,
                name: row.student!.name,
                email: row.student!.email,
                phone: row.student!.phone,
                dateOfBirth: row.student!.dateOfBirth ? row.student!.dateOfBirth.toISOString() : null,
                address: row.student!.address,
                level: row.student!.level,
                image: row.student!.image,
                createdAt: row.student!.createdAt.toISOString(),
                updatedAt: row.student!.updatedAt.toISOString(),
            }
        }))

        return NextResponse.json({
            success: true,
            data: formattedEnrollments,
        })
    } catch (error) {
        console.error("Error fetching student enrollments:", error)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        return NextResponse.json({
            success: false,
            error: "Failed to fetch student enrollments",
            details: errorMessage
        }, { status: 500 })
    }
}

// POST /api/student-enrollments - Enroll a student in a course
export async function POST(request: Request) {
    try {
        const body = await request.json()
        console.log("Enrolling student with body:", body)

        // Validate required fields
        const requiredFields = ['studentId', 'courseId']
        for (const field of requiredFields) {
            if (!body[field]) {
                return NextResponse.json({
                    success: false,
                    error: `Missing required field: ${field}`
                }, { status: 400 })
            }
        }

        // Check if student exists
        const studentExists = await db.query.student.findFirst({
            where: eq(student.id, body.studentId)
        })

        if (!studentExists) {
            return NextResponse.json({
                success: false,
                error: "Student not found"
            }, { status: 404 })
        }

        // Check if course exists and is active
        const courseExists = await db.query.course.findFirst({
            where: eq(course.id, body.courseId)
        })

        if (!courseExists) {
            return NextResponse.json({
                success: false,
                error: "Course not found"
            }, { status: 404 })
        }

        if (courseExists.status !== "Active") {
            return NextResponse.json({
                success: false,
                error: "Course is not active for enrollment"
            }, { status: 400 })
        }

        // Check if student is already enrolled in this course
        const existingEnrollment = await db.query.studentCourse.findFirst({
            where: eq(studentCourse.studentId, body.studentId) && eq(studentCourse.courseId, body.courseId)
        })

        if (existingEnrollment) {
            return NextResponse.json({
                success: false,
                error: "Student is already enrolled in this course"
            }, { status: 409 })
        }

        // Check if course has available spots
        const currentEnrollments = await db.query.studentCourse.findMany({
            where: eq(studentCourse.courseId, body.courseId)
        })

        if (currentEnrollments.length >= courseExists.maxStudents) {
            return NextResponse.json({
                success: false,
                error: "Course is full"
            }, { status: 400 })
        }

        // Create the enrollment
        const newEnrollment = await db.insert(studentCourse).values({
            id: randomUUID(),
            studentId: body.studentId,
            courseId: body.courseId,
            status: body.status || "Active",
        }).returning()

        // Update course current students count
        await db.update(course).set({
            currentStudents: courseExists.currentStudents + 1
        }).where(eq(course.id, body.courseId))

        const formattedEnrollment = {
            ...newEnrollment[0],
            enrolledAt: newEnrollment[0].enrolledAt.toISOString(),
            createdAt: newEnrollment[0].createdAt.toISOString(),
            updatedAt: newEnrollment[0].updatedAt.toISOString(),
        }

        return NextResponse.json({
            success: true,
            data: formattedEnrollment,
            message: "Student enrolled successfully"
        })
    } catch (error) {
        console.error("Error enrolling student:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to enroll student"
        }, { status: 500 })
    }
}

// DELETE /api/student-enrollments - Unenroll a student from a course
export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const studentId = searchParams.get('studentId')
        const courseId = searchParams.get('courseId')

        if (!studentId || !courseId) {
            return NextResponse.json({
                success: false,
                error: "Missing studentId or courseId parameters"
            }, { status: 400 })
        }

        // Check if enrollment exists
        const existingEnrollment = await db.query.studentCourse.findFirst({
            where: eq(studentCourse.studentId, studentId) && eq(studentCourse.courseId, courseId)
        })

        if (!existingEnrollment) {
            return NextResponse.json({
                success: false,
                error: "Enrollment not found"
            }, { status: 404 })
        }

        // Delete the enrollment
        const deletedEnrollment = await db.delete(studentCourse)
            .where(eq(studentCourse.studentId, studentId) && eq(studentCourse.courseId, courseId))
            .returning()

        // Update course current students count
        const courseExists = await db.query.course.findFirst({
            where: eq(course.id, courseId)
        })

        if (courseExists && courseExists.currentStudents > 0) {
            await db.update(course).set({
                currentStudents: courseExists.currentStudents - 1
            }).where(eq(course.id, courseId))
        }

        const formattedEnrollment = {
            ...deletedEnrollment[0],
            enrolledAt: deletedEnrollment[0].enrolledAt.toISOString(),
            createdAt: deletedEnrollment[0].createdAt.toISOString(),
            updatedAt: deletedEnrollment[0].updatedAt.toISOString(),
        }

        return NextResponse.json({
            success: true,
            data: formattedEnrollment,
            message: "Student unenrolled successfully"
        })
    } catch (error) {
        console.error("Error unenrolling student:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to unenroll student"
        }, { status: 500 })
    }
}
