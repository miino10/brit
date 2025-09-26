"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  BookOpen,
  Users,
  Calendar,
  Clock,
  Loader2
} from "lucide-react"

interface InstructorData {
  id: string;
  name: string;
  email: string;
  specialization: string;
  experienceYears?: number;
}

interface CourseData {
  id: string;
  name: string;
  schedule: string;
  status: string;
  totalEnrollments: number;
}

interface DashboardData {
  instructor: InstructorData;
  summary: {
    totalCourses: number;
    totalStudents: number;
    activeCourses: number;
  };
  courses: CourseData[];
}

export default function InstructorDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Check if user is authenticated and is an instructor
        const sessionResponse = await fetch('/api/auth/session')
        if (!sessionResponse.ok) {
          throw new Error('Failed to fetch session')
        }

        const sessionData = await sessionResponse.json()

        if (!sessionData.user) {
          router.replace('/login')
          return
        }

        if (sessionData.user.role !== 'instructor') {
          router.replace('/dashboard')
          return
        }

        // Fetch dashboard data
        const dashboardResponse = await fetch('/api/instructor/dashboard')
        if (!dashboardResponse.ok) {
          throw new Error('Failed to fetch dashboard data')
        }

        const data = await dashboardResponse.json()
        setDashboardData(data.data)

      } catch (err: any) {
        console.error('Error fetching dashboard data:', err)
        setError(err.message || 'Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [router])

  // Calculate today's classes
  const getTodaysClasses = () => {
    if (!dashboardData?.courses) return 0

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
    const todayLower = today.toLowerCase()

    return dashboardData.courses.filter(course => {
      const schedule = course.schedule.toLowerCase()
      return schedule.includes(todayLower.substring(0, 3))
    }).length
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-2">Error loading dashboard</p>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-gray-600">No dashboard data available</p>
        </div>
      </div>
    )
  }

  const { instructor, summary } = dashboardData
  const todaysClasses = getTodaysClasses()

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Welcome back, {instructor.name}
            </h2>
            <p className="text-gray-600">
              {instructor.specialization} • {instructor.experienceYears ? `${instructor.experienceYears} years experience` : 'Instructor'}
            </p>
            <p className="text-gray-600">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Today's Overview</div>
            <div className="text-lg font-medium text-gray-900">
              {todaysClasses} class{todaysClasses !== 1 ? 'es' : ''} scheduled
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">My Courses</p>
              <p className="text-2xl font-bold text-gray-900">{summary.totalCourses}</p>
              <p className="text-sm text-gray-600 mt-1">
                {summary.activeCourses} active course{summary.activeCourses !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{summary.totalStudents}</p>
              <p className="text-sm text-gray-600 mt-1">Across all courses</p>
            </div>
            <div className="p-2 rounded-lg bg-green-50 text-green-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">Today's Classes</p>
              <p className="text-2xl font-bold text-gray-900">{todaysClasses}</p>
              <p className="text-sm text-gray-600 mt-1">Scheduled today</p>
            </div>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <Calendar className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}