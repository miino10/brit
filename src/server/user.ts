"use server";

import { db } from "@/db";
import { user } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, inArray, not } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";


export const signIn = async (email: string, password: string) => {
    try {
        await auth.api.signInEmail({
            body: {
                email,
                password,
            }
        })

        return {
            success: true,
            message: "Signed in successfully."
        }
    } catch (error) {
        const e = error as Error

        return {
            success: false,
            message: e.message || "An unknown error occurred."
        }
    }
}

export const signUp = async (email: string, password: string, username: string) => {
    try {
        await auth.api.signUpEmail({
            body: {
                email,
                password,
                name: username
            }
        })

        return {
            success: true,
            message: "Signed up successfully."
        }
    } catch (error) {
        const e = error as Error

        return {
            success: false,
            message: e.message || "An unknown error occurred."
        }
    }
}

export const getCurrentUserName = async () => {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return { name: null };
        }

        const currentUser = await db.query.user.findFirst({
            where: eq(user.id, session.user.id),
            columns: {
                name: true,
                email: true,
                role: true
            }
        });

        return {
            name: currentUser?.name || null,
            email: currentUser?.email || session.user.email || null,
            role: currentUser?.role || 'student'
        };
    } catch (error) {
        console.error("Error getting current user name:", error);
        return { name: null };
    }
}

export const getCurrentUser = async () => {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return null;
        }

        // Try to get user from database, but if it fails, use session data
        try {
            const currentUser = await db.query.user.findFirst({
                where: eq(user.id, session.user.id),
            });

            if (currentUser) {
                return {
                    id: currentUser.id,
                    name: currentUser.name,
                    email: currentUser.email,
                    emailVerified: currentUser.emailVerified,
                    image: currentUser.image,
                    role: currentUser.role,
                    createdAt: currentUser.createdAt,
                    updatedAt: currentUser.updatedAt
                };
            }
        } catch (dbError) {
            console.warn("Database query failed, using session data:", dbError);
        }

        // Fallback to session data if database query fails
        return {
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
            emailVerified: false,
            image: session.user.image,
            role: 'student', // Default role
            createdAt: new Date(),
            updatedAt: new Date()
        };
    } catch (error) {
        console.error("Error getting current user:", error);
        return null;
    }
}

