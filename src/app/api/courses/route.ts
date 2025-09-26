import { course, instructor } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { randomUUID } from "crypto"
import { NextResponse } from "next/server"
import { db } from "@/db"

// GET /api/courses - Get all courses with instructor data
export async function GET() {
    try {
        // Get all courses first
        const courses = await db.query.course.findMany({
            orderBy: [desc(course.createdAt)],
        })

        // Get instructors for lookup
        const instructors = await db.query.instructor.findMany()

        // Create instructor lookup map
        const instructorMap = new Map(instructors.map(i => [i.id, i]))

        // Add instructor data to courses
        const coursesWithInstructors = courses.map(c => ({
            ...c,
            instructor: c.instructorId ? instructorMap.get(c.instructorId) : null,
            fee: c.fee ? Number(c.fee) : 0,
            createdAt: c.createdAt ? c.createdAt.toISOString() : new Date().toISOString(),
            updatedAt: c.updatedAt ? c.updatedAt.toISOString() : new Date().toISOString(),
        }))

        return NextResponse.json({
            success: true,
            data: coursesWithInstructors,
        })
    } catch (error) {
        console.error("Error fetching courses:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to fetch courses"
        }, { status: 500 })
    }
}

// POST /api/courses - Create a new course
export async function POST(request: Request) {
    try {
        const body = await request.json()
        console.log("Creating course with body:", body)

        // Validate required fields
        const requiredFields = ['name', 'category', 'level', 'duration', 'schedule', 'fee', 'maxStudents', 'instructorId']
        for (const field of requiredFields) {
            if (!body[field]) {
                return NextResponse.json({
                    success: false,
                    error: `Missing required field: ${field}`
                }, { status: 400 })
            }
        }

        // Check if instructor exists
        const instructorExists = await db.query.instructor.findFirst({
            where: eq(instructor.id, body.instructorId)
        })

        if (!instructorExists) {
            return NextResponse.json({
                success: false,
                error: "Instructor not found"
            }, { status: 404 })
        }

        // Create the course
        const newCourse = await db.insert(course).values({
            id: randomUUID(),
            name: body.name,
            description: body.description,
            category: body.category,
            level: body.level,
            duration: body.duration,
            schedule: body.schedule,
            fee: body.fee.toString(),
            maxStudents: body.maxStudents,
            room: body.room,
            instructorId: body.instructorId,
            status: body.status || "Active",
            currentStudents: 0,
        }).returning()

        const formattedCourse = {
            ...newCourse[0],
            fee: newCourse[0].fee ? Number(newCourse[0].fee) : 0,
            createdAt: newCourse[0].createdAt ? newCourse[0].createdAt.toISOString() : new Date().toISOString(),
            updatedAt: newCourse[0].updatedAt ? newCourse[0].updatedAt.toISOString() : new Date().toISOString(),
        }

        return NextResponse.json({
            success: true,
            data: formattedCourse,
            message: "Course created successfully"
        })
    } catch (error) {
        console.error("Error creating course:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to create course"
        }, { status: 500 })
    }
}