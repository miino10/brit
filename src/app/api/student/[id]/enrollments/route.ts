import { student, studentCourse, course, instructor } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { NextResponse } from "next/server"
import { db } from "@/db"

// GET /api/students/[id]/enrollments - Get all enrollments for a specific student
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        // Check if student exists
        const studentExists = await db.query.student.findFirst({
            where: eq(student.id, params.id)
        })

        if (!studentExists) {
            return NextResponse.json({
                success: false,
                error: "Student not found"
            }, { status: 404 })
        }

        // Get enrollments with course and instructor data
        const enrollments = await db.select()
            .from(studentCourse)
            .leftJoin(course, eq(studentCourse.courseId, course.id))
            .leftJoin(instructor, eq(course.instructorId, instructor.id))
            .where(eq(studentCourse.studentId, params.id))
            .orderBy(desc(studentCourse.enrolledAt))

        // Transform the joined data to match expected format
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
            }
        }))

        return NextResponse.json({
            success: true,
            data: formattedEnrollments,
        })
    } catch (error) {
        console.error("Error fetching student enrollments:", error)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        console.error("Error details:", errorMessage)
        return NextResponse.json({
            success: false,
            error: "Failed to fetch student enrollments",
            details: errorMessage
        }, { status: 500 })
    }
}
