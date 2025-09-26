import { instructor, user } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { randomUUID } from "crypto"
import { NextResponse } from "next/server"
import { signUp } from "@/server/user"
import { db } from "@/db"

// GET /api/instructors - Get all instructors
export async function GET() {
    try {
        const instructors = await db.query.instructor.findMany({
            orderBy: [desc(instructor.createdAt)],
        })

        const formattedInstructors = instructors.map(i => ({
            ...i,
            createdAt: i.createdAt ? i.createdAt.toISOString() : new Date().toISOString(),
            updatedAt: i.updatedAt ? i.updatedAt.toISOString() : new Date().toISOString(),
        }))

        return NextResponse.json({
            success: true,
            data: formattedInstructors,
        })
    } catch (error) {
        console.error("Error fetching instructors:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to fetch instructors"
        }, { status: 500 })
    }
}

// POST /api/instructors - Create a new instructor
export async function POST(request: Request) {
    try {
        const body = await request.json()
        console.log("Creating instructor with body:", body)

        // Validate required fields
        const requiredFields = ['name', 'email', 'specialization', 'password']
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
        const existingInstructor = await db.query.instructor.findFirst({
            where: eq(instructor.email, body.email)
        })

        if (existingInstructor) {
            return NextResponse.json({
                success: false,
                error: "Instructor with this email already exists"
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

        // Update the user role to 'instructor'
        await db.update(user)
            .set({ role: 'instructor' })
            .where(eq(user.id, userId));

        // Create the instructor with userId
        const newInstructor = await db.insert(instructor).values({
            id: randomUUID(),
            name: body.name,
            email: body.email,
            phone: body.phone || null,
            bio: body.bio || null,
            specialization: body.specialization,
            experienceYears: body.experienceYears ? parseInt(body.experienceYears) : null,
            image: body.image || null,
        }).returning()

        const formattedInstructor = {
            ...newInstructor[0],
            createdAt: newInstructor[0].createdAt.toISOString(),
            updatedAt: newInstructor[0].updatedAt.toISOString(),
        }

        return NextResponse.json({
            success: true,
            data: formattedInstructor,
            credentials: {
                email: body.email,
                password: body.password
            },
            message: "Instructor created successfully with login credentials"
        })
    } catch (error) {
        console.error("Error creating instructor:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to create instructor"
        }, { status: 500 })
    }
}
