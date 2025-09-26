import { instructor } from "@/db/schema"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { db } from "@/db"

// GET /api/instructors/[id] - Get a specific instructor by ID
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const instructorData = await db.query.instructor.findFirst({
            where: eq(instructor.id, params.id),
        })

        if (!instructorData) {
            return NextResponse.json({
                success: false,
                error: "Instructor not found"
            }, { status: 404 })
        }

        const formattedInstructor = {
            ...instructorData,
            createdAt: instructorData.createdAt.toISOString(),
            updatedAt: instructorData.updatedAt.toISOString(),
        }

        return NextResponse.json({
            success: true,
            data: formattedInstructor,
        })
    } catch (error) {
        console.error("Error fetching instructor:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to fetch instructor"
        }, { status: 500 })
    }
}

// PUT /api/instructors/[id] - Update a specific instructor
export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json()
        console.log("Updating instructor with body:", body)

        // Check if instructor exists
        const existingInstructor = await db.query.instructor.findFirst({
            where: eq(instructor.id, params.id)
        })

        if (!existingInstructor) {
            return NextResponse.json({
                success: false,
                error: "Instructor not found"
            }, { status: 404 })
        }

        // If email is being updated, check if it already exists for another instructor
        if (body.email && body.email !== existingInstructor.email) {
            const emailExists = await db.query.instructor.findFirst({
                where: eq(instructor.email, body.email)
            })

            if (emailExists) {
                return NextResponse.json({
                    success: false,
                    error: "Instructor with this email already exists"
                }, { status: 409 })
            }
        }

        // Prepare update data
        const updateData: any = {}
        if (body.name !== undefined) updateData.name = body.name
        if (body.email !== undefined) updateData.email = body.email
        if (body.phone !== undefined) updateData.phone = body.phone
        if (body.bio !== undefined) updateData.bio = body.bio
        if (body.specialization !== undefined) updateData.specialization = body.specialization
        if (body.experienceYears !== undefined) updateData.experienceYears = body.experienceYears ? parseInt(body.experienceYears) : null
        if (body.image !== undefined) updateData.image = body.image

        const updatedInstructor = await db
            .update(instructor)
            .set(updateData)
            .where(eq(instructor.id, params.id))
            .returning()

        const formattedInstructor = {
            ...updatedInstructor[0],
            createdAt: updatedInstructor[0].createdAt.toISOString(),
            updatedAt: updatedInstructor[0].updatedAt.toISOString(),
        }

        return NextResponse.json({
            success: true,
            data: formattedInstructor,
            message: "Instructor updated successfully"
        })
    } catch (error) {
        console.error("Error updating instructor:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to update instructor"
        }, { status: 500 })
    }
}

// DELETE /api/instructors/[id] - Delete a specific instructor
export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const existingInstructor = await db.query.instructor.findFirst({
            where: eq(instructor.id, params.id)
        })

        if (!existingInstructor) {
            return NextResponse.json({
                success: false,
                error: "Instructor not found"
            }, { status: 404 })
        }

        const deletedInstructor = await db
            .delete(instructor)
            .where(eq(instructor.id, params.id))
            .returning()

        const formattedInstructor = {
            ...deletedInstructor[0],
            createdAt: deletedInstructor[0].createdAt.toISOString(),
            updatedAt: deletedInstructor[0].updatedAt.toISOString(),
        }

        return NextResponse.json({
            success: true,
            data: formattedInstructor,
            message: "Instructor deleted successfully"
        })
    } catch (error) {
        console.error("Error deleting instructor:", error)
        return NextResponse.json({
            success: false,
            error: "Failed to delete instructor"
        }, { status: 500 })
    }
}
