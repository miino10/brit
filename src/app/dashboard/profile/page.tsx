"use client"

import { useState, useEffect } from "react"
import { User, Loader2, Mail, Phone, Calendar, Shield, MapPin, GraduationCap, Briefcase, Clock, CheckCircle, XCircle, Building } from "lucide-react"


interface UserProfile {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  role: string
  createdAt: string
  updatedAt: string
  roleData: any
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        console.log("Fetching profile using session...")

        // Get current session data (like the dashboard does)
        const response = await fetch('/api/auth/session')
        if (!response.ok) {
          throw new Error(`Failed to fetch session: ${response.status}`)
        }

        const sessionData = await response.json()
        console.log("Session data received:", sessionData)

        if (!sessionData.user) {
          throw new Error('No authenticated user found')
        }

        // Get role-specific data from profile API
        const profileResponse = await fetch(`/api/user/profile`)
        if (!profileResponse.ok) {
          throw new Error(`Failed to fetch profile data: ${profileResponse.status}`)
        }

        const profileData = await profileResponse.json()
        console.log("Profile data received:", profileData)

        if (profileData.success) {
          setProfile(profileData.profile)
        } else {
          throw new Error(profileData.error || 'Failed to load profile data')
        }
      } catch (err) {
        console.error("Profile fetch error:", err)
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
          </div>
          <p className="text-gray-600 text-lg">Loading your profile...</p>
          <p className="text-gray-400 text-sm mt-1">Please wait while we fetch your information</p>
        </div>
      </div>
    )
  }

  const createSampleData = async () => {
    try {
      setLoading(true)
      setError(null)
      setSuccess(null)

      // Get current session data
      const sessionResponse = await fetch('/api/auth/session')
      if (!sessionResponse.ok) {
        throw new Error('Failed to get session data')
      }

      const sessionData = await sessionResponse.json()
      console.log("Session data received:", sessionData)

      if (!sessionData.user) {
        throw new Error('No authenticated user found')
      }

      // Create sample data via API
      const createResponse = await fetch('/api/user/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: sessionData.user.id,
          role: sessionData.user.role
        })
      })

      if (!createResponse.ok) {
        throw new Error('Failed to create profile data')
      }

      const result = await createResponse.json()
      console.log("Create result:", result)

      if (result.success) {
        setSuccess('Profile data created successfully!')

        // Fetch the updated profile data
        const profileResponse = await fetch('/api/user/profile')
        if (profileResponse.ok) {
          const profileData = await profileResponse.json()
          if (profileData.success) {
            setProfile(profileData.profile)
          }
        }
      } else {
        throw new Error(result.error || 'Failed to create profile data')
      }
    } catch (err) {
      console.error("Error creating sample data:", err)
      setError(err instanceof Error ? err.message : 'Failed to create sample data')
      setSuccess(null)
    } finally {
      setLoading(false)
    }
  }

  if (error || !profile) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="text-center">
          <div className="text-red-600 mb-2">⚠️ Error loading profile</div>
          <p className="text-red-700 mb-4">{error || 'Profile not found'}</p>

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-green-700">✅ {success}</p>
            </div>
          )}

          <button
            onClick={createSampleData}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating Real Data...' : 'Create Real Profile Data'}
          </button>
          <p className="text-sm text-gray-600 mt-2">
            This will check for your authenticated session and create role-specific data if needed.
          </p>
        </div>
      </div>
    )
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Shield className="h-5 w-5 text-red-600" />
      case 'instructor': return <Briefcase className="h-5 w-5 text-blue-600" />
      case 'student': return <GraduationCap className="h-5 w-5 text-green-600" />
      default: return <User className="h-5 w-5 text-gray-600" />
    }
  }

  const getRoleName = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrator'
      case 'instructor': return 'Instructor'
      case 'student': return 'Student'
      default: return role
    }
  }

  return (
    <div className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min space-y-6">
          {/* Profile Header */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt={profile.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-semibold text-gray-700">
                    {profile.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl font-bold text-gray-900">{profile.name}</h2>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    profile.role === 'admin'
                      ? 'bg-red-100 text-red-800'
                      : profile.role === 'instructor'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {getRoleIcon(profile.role)}
                    <span className="ml-1">{getRoleName(profile.role)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-gray-600">
                  <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                    <span>{profile.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600">Email Verified</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">
                      Joined {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Personal Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-600" />
                Basic Information
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <User className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Full Name</p>
                    <p className="font-medium">{profile.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Email Address</p>
                    <p className="font-medium">{profile.email}</p>
              </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  {getRoleIcon(profile.role)}
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <p className="font-medium">{getRoleName(profile.role)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <div>
                    <p className="text-sm text-gray-500">Email Status</p>
                    <p className="font-medium text-green-600">Verified</p>
                  </div>
                </div>
                </div>
              </div>

            {/* Role-Specific Information */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                {profile.role === 'student' ? (
                  <GraduationCap className="h-5 w-5 text-green-600" />
                ) : profile.role === 'instructor' ? (
                  <Briefcase className="h-5 w-5 text-blue-600" />
                ) : (
                  <Shield className="h-5 w-5 text-red-600" />
                )}
                {profile.role === 'student' ? 'Academic Information' : profile.role === 'instructor' ? 'Professional Information' : 'System Information'}
              </h3>
              <div className="space-y-4">
                {profile.roleData ? (
                <>
                  {profile.role === 'student' && (
                    <>
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <GraduationCap className="h-4 w-4 text-gray-500" />
                          <div>
                            <p className="text-sm text-gray-500">English Level</p>
                            <p className="font-medium">{profile.roleData.level || 'Not specified'}</p>
                          </div>
                        </div>

                        {profile.roleData.phone && (
                          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <Phone className="h-4 w-4 text-gray-500" />
                            <div>
                              <p className="text-sm text-gray-500">Phone Number</p>
                              <p className="font-medium">{profile.roleData.phone}</p>
                        </div>
                      </div>
                        )}

                      {profile.roleData.address && (
                          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <MapPin className="h-4 w-4 text-gray-500" />
                            <div>
                              <p className="text-sm text-gray-500">Address</p>
                              <p className="font-medium">{profile.roleData.address}</p>
                            </div>
                          </div>
                        )}

                        {profile.roleData.dateOfBirth && (
                          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            <div>
                              <p className="text-sm text-gray-500">Date of Birth</p>
                              <p className="font-medium">
                                {new Date(profile.roleData.dateOfBirth).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {profile.role === 'instructor' && (
                    <>
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <Building className="h-4 w-4 text-gray-500" />
                          <div>
                            <p className="text-sm text-gray-500">Specialization</p>
                            <p className="font-medium">{profile.roleData.specialization || 'Not specified'}</p>
                      </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <Clock className="h-4 w-4 text-gray-500" />
                          <div>
                            <p className="text-sm text-gray-500">Experience</p>
                            <p className="font-medium">{profile.roleData.experienceYears ? `${profile.roleData.experienceYears} years` : 'Not specified'}</p>
                          </div>
                        </div>

                        {profile.roleData.phone && (
                          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <Phone className="h-4 w-4 text-gray-500" />
                            <div>
                              <p className="text-sm text-gray-500">Phone Number</p>
                              <p className="font-medium">{profile.roleData.phone}</p>
                          </div>
                        </div>
                      )}

                      {profile.roleData.bio && (
                          <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-500 mb-1">Bio</p>
                            <p className="font-medium">{profile.roleData.bio}</p>
                        </div>
                      )}
                    </>
                  )}
                </>
                ) : (
                  <div className="p-4 bg-gray-50 rounded-lg text-center">
                    <p className="text-gray-500">No additional information available</p>
                  </div>
              )}
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-600" />
              Account Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Calendar className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Account Created</p>
                  <p className="font-medium">
                  {new Date(profile.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Clock className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Last Updated</p>
                  <p className="font-medium">
                  {new Date(profile.updatedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                  </p>
                </div>
              </div>
            </div>
          </div>
    </div>
  )
}
