"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { UserCheck, Users, DollarSign, Clock, MapPin, User, Calendar, BookOpen } from "lucide-react"
import { toast } from "sonner"
import axios from "axios"

interface Course {
  id: string
  name: string
  description: string
  category: string
  level: string
  duration: string
  schedule: string
  fee: number
  status: string
  room: string | null
  enrollment: {
    enrolledAt: string
    status: string
  }
  instructor: {
    id: string
    name: string
    email: string
  } | null
}

export default function EnrolledCoursesPage() {
  const [sessionData, setSessionData] = useState<any>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Check session on component mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        setSessionLoading(true)
        const response = await fetch('/api/auth/session')
        if (response.ok) {
          const sessionData = await response.json()
          setSessionData(sessionData)
        } else {
          setSessionData(null)
        }
      } catch (error) {
        console.error('Session check failed:', error)
        setSessionData(null)
      } finally {
        setSessionLoading(false)
      }
    }

    checkSession()
  }, [])

  useEffect(() => {
    if (sessionData?.user) {
      const loadEnrolledCourses = async () => {
        try {
          console.log('Fetching enrolled courses...')
          console.log('Session data:', sessionData)
          const response = await axios.get('/api/student/courses', {
            headers: {
              'Content-Type': 'application/json',
              // Let axios handle cookies automatically
            },
            withCredentials: true
          })
          console.log('Enrolled courses API Response:', response.data)

          if (response.data.success) {
            setCourses(response.data.data)
          } else {
            console.error('Enrolled courses API returned error:', response.data)
            toast.error(response.data.error || 'Failed to load enrolled courses')
          }
        } catch (error) {
          console.error('Error loading enrolled courses:', error)

          if (axios.isAxiosError(error)) {
            console.error('Axios error details:', {
              status: error.response?.status,
              data: error.response?.data,
              headers: error.response?.headers
            })
            toast.error(`Failed to load enrolled courses: ${error.response?.data?.error || error.message}`)
          } else {
            toast.error('Failed to load enrolled courses')
          }
        } finally {
          setIsLoading(false)
        }
      }
      loadEnrolledCourses()
    }
  }, [sessionData])

  const handleWithdraw = async (courseId: string) => {
    if (!confirm('Are you sure you want to withdraw from this course? This action cannot be undone.')) {
      return
    }

    try {
      console.log('Attempting to withdraw from course:', courseId)

      // First, let's debug what the current state is
      try {
        const debugResponse = await axios.post('/api/debug-enrollment', { courseId })
        console.log('Debug response:', debugResponse.data)
      } catch (debugError) {
        console.log('Debug endpoint failed:', debugError)
      }

      const response = await axios.post('/api/student/withdraw', { courseId })
      console.log('Withdrawal response:', response.data)

      if (response.data.success) {
        toast.success('Successfully withdrawn from course!')
        // Refresh both available and enrolled courses lists
        // The withdrawn course should now appear in available courses
        // and disappear from enrolled courses
        window.location.reload()
      } else {
        console.error('Withdrawal failed:', response.data)

        // Show more specific error messages based on the error type
        let errorMessage = 'Failed to withdraw from course';
        if (response.data.error) {
          switch (response.data.error) {
            case 'Student not found':
              errorMessage = 'Your student profile was not found. Please contact an administrator.';
              break;
            case 'Not enrolled in this course':
              errorMessage = 'You are not enrolled in this course.';
              break;
            case 'Already withdrawn from this course':
              errorMessage = 'You have already withdrawn from this course.';
              break;
            case 'Database error while updating enrollment status':
              errorMessage = 'There was a database error. Please try again or contact an administrator.';
              break;
            default:
              errorMessage = response.data.error;
          }
        }

        toast.error(errorMessage)
      }
    } catch (error) {
      console.error('Error withdrawing from course:', error)

      if (axios.isAxiosError(error)) {
        console.error('Axios error details:', {
          status: error.response?.status,
          data: error.response?.data,
          headers: error.response?.headers
        })
        toast.error(`Failed to withdraw from course: ${error.response?.data?.error || error.message}`)
      } else {
        toast.error('Failed to withdraw from course')
      }
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      case 'Dropped': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  if (sessionLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading enrolled courses...</p>
        </div>
      </div>
    )
  }

  if (!sessionData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-600 mb-4">⚠️ Authentication Required</div>
          <p className="text-gray-600 mb-4">Please log in to view your enrolled courses.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">My Enrolled Courses</h2>
        <p className="text-gray-600">Courses you've enrolled in</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading enrolled courses...</p>
          </div>
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12">
          <div className="text-center">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Enrolled Courses</h3>
            <p className="text-gray-600 mb-4">
              You haven't enrolled in any courses yet. Browse available courses to get started.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Card key={course.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{course.name}</CardTitle>
                    <CardDescription className="mt-1">{course.description}</CardDescription>
                  </div>
                  <Badge className={getStatusColor(course.status)}>{course.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-gray-500" />
                    <span>{course.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span>{course.level}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-gray-500" />
                    <span>${course.fee}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span>
                    Enrolled: {course.enrollment?.enrolledAt ? new Date(course.enrollment.enrolledAt).toLocaleDateString() : 'Unknown'}
                    {course.room && (
                      <span className="ml-2 text-gray-500">• Room {course.room}</span>
                    )}
                  </span>
                </div>

                {course.schedule && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span>{course.schedule}</span>
                  </div>
                )}

                {course.instructor && (
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600">
                      Instructor: {course.instructor.name}
                    </span>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {/* TODO: Add view course details */}}
                  >
                    View Details
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {/* TODO: Add withdraw functionality */}}
                  >
                    Withdraw
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
