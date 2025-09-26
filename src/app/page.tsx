import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md space-y-8 text-center">
        {/* Logo */}
        <div className="flex justify-center">
        <div className="flex h-50 w-50 items-center justify-center">
          <img
            src="/bri.webp"
            alt="Britanica Logo"
            className="h-full w-full object-contain"
          />
        </div>
        </div>

        {/* Welcome Text */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Britanica</h1>
          <p className="text-gray-600">Choose how you'd like to continue</p>
        </div>

        {/* Navigation Buttons */}
        <div className="space-y-4">
          <Link href="/login">
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              Sign In
            </Button>
          </Link>

          <Link href="/signup">
            <Button variant="outline" className="w-full border-gray-300 text-gray-700 hover:bg-gray-50">
              Create New Account
            </Button>
          </Link>

          <Link href="/dashboard">
            <Button variant="outline" className="w-full border-gray-300 text-gray-700 hover:bg-gray-50">
              Go to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
