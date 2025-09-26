"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Users, DollarSign, Clock, MapPin, User, Calendar } from "lucide-react"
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
  maxStudents: number
  currentStudents: number
  status: string
  room: string | null
  instructor: {
    id: string
    name: string
    email: string
    specialization: string
  } | null
}

export default function AvailableCoursesPage() {
  const [sessionData, setSessionData] = useState<any>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [enrollingCourse, setEnrollingCourse] = useState<string | null>(null)
  const [isCleaningUp, setIsCleaningUp] = useState(false)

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

  const handleCleanupEnrollments = async () => {
    setIsCleaningUp(true)
    try {
      console.log('Starting enrollment cleanup...')
      const response = await axios.post('/api/student/cleanup-enrollments')
      console.log('Cleanup response:', response.data)

      if (response.data.success) {
        toast.success(`Enrollment cleanup completed! Cleaned up ${response.data.results.cleaned} records.`)
        // Refresh the courses list after cleanup
        window.location.reload()
      } else {
        toast.error(response.data.error || 'Failed to cleanup enrollments')
      }
    } catch (error) {
      console.error('Error during cleanup:', error)
      toast.error('Failed to cleanup enrollments')
    } finally {
      setIsCleaningUp(false)
    }
  }

  useEffect(() => {
    if (sessionData?.user) {
      const loadAvailableCourses = async () => {
        try {
          console.log('Fetching available courses...')
          console.log('Session data:', sessionData)
          const response = await axios.get('/api/student/available-courses', {
            headers: {
              'Content-Type': 'application/json',
            },
            withCredentials: true
          })
          console.log('API Response:', response.data)

          if (response.data.success) {
            setCourses(response.data.data)
          } else {
            console.error('API returned error:', response.data)
            toast.error(response.data.error || 'Failed to load available courses')
          }
        } catch (error) {
          console.error('Error loading available courses:', error)

          if (axios.isAxiosError(error)) {
            console.error('Axios error details:', {
              status: error.response?.status,
              data: error.response?.data,
              headers: error.response?.headers
            })
            toast.error(`Failed to load available courses: ${error.response?.data?.error || error.message}`)
          } else {
            toast.error('Failed to load available courses')
          }
        } finally {
          setIsLoading(false)
        }
      }
      loadAvailableCourses()
    }
  }, [sessionData])

  if (sessionLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!sessionData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-600 mb-4">⚠️ Authentication Required</div>
          <p className="text-gray-600 mb-4">Please log in to view available courses.</p>
        </div>
      </div>
    )
  }

  const handleEnroll = async (courseId: string) => {
    setEnrollingCourse(courseId)
    try {
      console.log('Attempting to enroll in course:', courseId)

      // First, let's debug what the current state is
      try {
        const debugResponse = await axios.post('/api/debug-enrollment', { courseId })
        console.log('Debug response:', debugResponse.data)
      } catch (debugError) {
        console.log('Debug endpoint failed:', debugError)
      }

      const response = await axios.post('/api/student/enroll', { courseId })
      console.log('Enrollment response:', response.data)

      if (response.data.success) {
        toast.success('Successfully enrolled in course!')
        // Refresh the courses list - the enrolled course will be removed from available courses
        // and will appear in the enrolled courses list
        window.location.reload()
      } else {
        console.error('Enrollment failed:', response.data)

        // Show more specific error messages based on the error type
        let errorMessage = 'Failed to enroll in course';
        if (response.data.error) {
          switch (response.data.error) {
            case 'Student not found':
              errorMessage = 'Your student profile was not found. Please contact an administrator.';
              break;
            case 'Course not found':
              errorMessage = 'The selected course was not found. Please try again.';
              break;
            case 'Course is not available for enrollment':
              errorMessage = 'This course is not currently accepting enrollments.';
              break;
            case 'Course is full':
              errorMessage = 'This course is already full. Please choose another course.';
              break;
            case 'Already enrolled in this course':
              errorMessage = 'You are already enrolled in this course. Check your enrolled courses list or try the cleanup button.';
              break;
            case 'Database error while checking enrollment':
              errorMessage = 'There was a database error. Please try the cleanup button or contact an administrator.';
              break;
            default:
              errorMessage = response.data.error;
          }
        }

        toast.error(errorMessage)

        // If enrollment fails due to existing enrollment, suggest cleanup
        if (response.data.error?.includes('enrolled') || response.data.error?.includes('database')) {
          toast.error('💡 Try clicking the "Cleanup Enrollments" button to fix any issues with your enrollment records.', {
            duration: 5000
          });
        }
      }
    } catch (error) {
      console.error('Error enrolling in course:', error)

      if (axios.isAxiosError(error)) {
        console.error('Axios error details:', {
          status: error.response?.status,
          data: error.response?.data,
          headers: error.response?.headers
        })
        toast.error(`Failed to enroll in course: ${error.response?.data?.error || error.message}`)
      } else {
        toast.error('Failed to enroll in course')
      }
    } finally {
      setEnrollingCourse(null)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-gray-100 text-gray-800';
      case 'Full': return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Available Courses</h2>
          <p className="text-gray-600">Browse and enroll in courses</p>
        </div>
        <Button
          onClick={handleCleanupEnrollments}
          disabled={isCleaningUp}
          variant="outline"
          className="flex items-center gap-2"
        >
          {isCleaningUp ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
              Cleaning up...
            </>
          ) : (
            <>
              <Clock className="h-4 w-4" />
              Cleanup Enrollments
            </>
          )}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading available courses...</p>
          </div>
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12">
          <div className="text-center">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Courses Available</h3>
            <p className="text-gray-600 mb-4">
              There are currently no courses available for enrollment. Check back later or contact an administrator.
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
                    {course.currentStudents}/{course.maxStudents} students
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

                <Button
                  onClick={() => handleEnroll(course.id)}
                  disabled={enrollingCourse === course.id || course.status !== 'Active'}
                  className="w-full"
                  variant={course.status === 'Active' ? 'default' : 'secondary'}
                >
                  {enrollingCourse === course.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Enrolling...
                    </>
                  ) : course.status === 'Active' ? (
                    'Enroll Now'
                  ) : (
                    'Not Available'
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
