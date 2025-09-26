"use client"
import { useState } from "react"
import { useUserSession } from "@/hooks/use-session"
import { signOut } from "@/lib/auth-client"
import { User, LogOut, Loader2 } from "lucide-react"

export function DashboardHeader() {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const { user, isLoading: sessionLoading } = useUserSession()

  const handleSignOut = async () => {
    setIsSigningOut(true)

    try {
      // Clear any local session data first
      localStorage.clear()
      sessionStorage.clear()

      // Call signOut with immediate redirect
      await signOut()

      // Force immediate redirect (don't wait for response)
      setTimeout(() => {
        window.location.replace('/login')
      }, 100) // Small delay to ensure signOut starts
    } catch (error) {
      console.error('Error signing out:', error)
      // Immediate fallback redirect
      window.location.replace('/login')
    }
  }

  return (
    <div className="bg-white border-b border-gray-200 px-8 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {sessionLoading ? 'Loading...' : user?.name || 'User'}
              </p>
              <p className="text-xs text-gray-500 capitalize">
                {sessionLoading ? 'Loading...' : user?.role || 'Role'}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSigningOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          {isSigningOut ? 'Signing Out...' : 'Sign Out'}
        </button>
      </div>
    </div>
  )
}
