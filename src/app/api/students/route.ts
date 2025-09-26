import { student, user } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { randomUUID } from "crypto"
import { NextResponse } from "next/server"
import { db } from "@/db"
import { signUp } from "@/server/user"
// GET /api/students - Get all students
export async function GET(request: Request) {
    try {
        const students = await db.query.student.findMany({
            orderBy: [desc(student.createdAt)],
        })

        const formattedStudents = students.map(s => ({
            ...s,
            createdAt: s.createdAt ? s.createdAt.toISOString() : new Date().toISOString(),
            updatedAt: s.updatedAt ? s.updatedAt.toISOString() : new Date().toISOString(),
            dateOfBirth: s.dateOfBirth ? s.dateOfBirth.toISOString() : null,
        }))

        return NextResponse.json({
            success: true,
            data: formattedStudents,
        })
    } catch (error) {
        console.error("Error fetching students:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to fetch students"
        }, { status: 500 })
    }
}

// POST /api/students - Create a new student
export async function POST(request: Request) {
    try {
        const body = await request.json()
        console.log("Creating student with body:", body)

        // Validate required fields
        const requiredFields = ['name', 'email', 'level', 'password']
        for (const field of requiredFields) {
            if (!body[field]) {
                return NextResponse.json({
                    success: false,
                    error: `Missing required field: ${field}`
                }, { status: 400 })
            }
        }

        // Validate password strength (minimum 6 characters)
        if (body.password.length < 6) {
            return NextResponse.json({
                success: false,
                error: "Password must be at least 6 characters long"
            }, { status: 400 })
        }

        // Check if email already exists
        const existingStudent = await db.query.student.findFirst({
            where: eq(student.email, body.email)
        })

        if (existingStudent) {
            return NextResponse.json({
                success: false,
                error: "Student with this email already exists"
            }, { status: 409 })
        }

        // Create user account using the existing signUp function
        const signUpResult = await signUp(body.email, body.password, body.name);

        if (!signUpResult.success) {
            return NextResponse.json({
                success: false,
                error: signUpResult.message || "Failed to create user account"
            }, { status: 400 })
        }

        // Get the userId of the newly created user
        const newUser = await db.query.user.findFirst({
            where: eq(user.email, body.email)
        });

        if (!newUser) {
            return NextResponse.json({
                success: false,
                error: "Failed to retrieve created user"
            }, { status: 500 })
        }

        const userId = newUser.id;

        // Update the user role to 'student'
        await db.update(user)
            .set({ role: 'student' })
            .where(eq(user.id, userId));

        // Create the student with userId
        const newStudent = await db.insert(student).values({
            id: randomUUID(),
            name: body.name,
            email: body.email,
            phone: body.phone || null,
            dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
            address: body.address || null,
            level: body.level,
            image: body.image || null,
            userId: userId,
        }).returning()

        const formattedStudent = {
            ...newStudent[0],
            createdAt: newStudent[0].createdAt.toISOString(),
            updatedAt: newStudent[0].updatedAt.toISOString(),
            dateOfBirth: newStudent[0].dateOfBirth ? newStudent[0].dateOfBirth.toISOString() : null,
        }

        return NextResponse.json({
            success: true,
            data: formattedStudent,
            credentials: {
                email: body.email,
                password: body.password
            },
            message: "Student created successfully with login credentials"
        })
    } catch (error) {
        console.error("Error creating student:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to create student"
        }, { status: 500 })
    }
}
