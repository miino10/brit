import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
    // Get the pathname to determine which route is being accessed
    const pathname = request.nextUrl.pathname;
    console.log('Middleware checking path:', pathname);

    // Handle authentication for different routes
    if (pathname.startsWith('/dashboard')) {
        console.log('Dashboard route accessed, checking authentication');

        try {
            // Check if user has a valid session
            const sessionResponse = await fetch(`${request.nextUrl.origin}/api/auth/session`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Cookie': request.headers.get('cookie') || '',
                },
                credentials: 'include',
            });

            const sessionData = await sessionResponse.json();

            // If no valid session, redirect to login
            if (!sessionResponse.ok || !sessionData.user) {
                console.log('No valid session found, redirecting to login');
                return NextResponse.redirect(new URL('/login', request.url));
            }

            console.log('Valid session found, allowing dashboard access');
            return NextResponse.next();
        } catch (error) {
            console.error('Middleware error checking session:', error);
            // On error, redirect to login to be safe
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    // Redirect authenticated users from home page to dashboard
    if (pathname === '/') {
        console.log('Home page accessed, checking if user is already authenticated');

        try {
            // Check if user has a valid session
            const sessionResponse = await fetch(`${request.nextUrl.origin}/api/auth/session`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Cookie': request.headers.get('cookie') || '',
                },
                credentials: 'include',
            });

            const sessionData = await sessionResponse.json();

            // If user is already authenticated, redirect to dashboard
            if (sessionResponse.ok && sessionData.user) {
                console.log('User already authenticated, redirecting to dashboard');
                return NextResponse.redirect(new URL('/dashboard', request.url));
            }

            console.log('No authenticated user, allowing access to home page');
            return NextResponse.next();
        } catch (error) {
            console.error('Middleware error checking session:', error);
            // On error, allow access to home page to be safe
            return NextResponse.next();
        }
    }

    // Redirect authenticated users away from login/signup pages
    if (pathname === '/login' || pathname === '/signup') {
        console.log('Login/signup page accessed, checking if user is already authenticated');

        try {
            // Check if user has a valid session
            const sessionResponse = await fetch(`${request.nextUrl.origin}/api/auth/session`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Cookie': request.headers.get('cookie') || '',
                },
                credentials: 'include',
            });

            const sessionData = await sessionResponse.json();

            // If user is already authenticated, redirect to dashboard
            if (sessionResponse.ok && sessionData.user) {
                console.log('User already authenticated, redirecting to dashboard');
                return NextResponse.redirect(new URL('/dashboard', request.url));
            }

            console.log('No authenticated user, allowing access to login/signup');
            return NextResponse.next();
        } catch (error) {
            console.error('Middleware error checking session:', error);
            // On error, allow access to login/signup to be safe
            return NextResponse.next();
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard", "/dashboard/:path*", "/login", "/signup", "/"],
};