"use client"
import {
  BookOpen,
  Clock,
  Calendar,
  Trophy,
  Target,
  TrendingUp,
  CheckCircle,
  PlayCircle
} from "lucide-react"
import { useEffect, useState } from "react"
import Link from "next/link"

interface EnrollmentData {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
  status: string;
  course: {
    id: string;
    name: string;
    description: string;
    category: string;
    level: string;
    duration: string;
    schedule: string;
    fee: number;
    maxStudents: number;
    currentStudents: number;
    status: string;
    room: string;
    instructorId: string;
    instructor: any;
    createdAt: string;
    updatedAt: string;
  };
  student: {
    id: string;
    name: string;
    email: string;
    phone: string;
    dateOfBirth: string | null;
    address: string;
    level: string;
    image: string;
    createdAt: string;
    updatedAt: string;
  };
}

interface LearningStats {
  title: string;
  value: string;
  icon: React.ReactNode;
  bgColor: string;
}

export default function StudentDashboard() {
  const [enrollments, setEnrollments] = useState<EnrollmentData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const response = await fetch('/api/student-enrollments')
        if (!response.ok) {
          throw new Error('Failed to fetch enrollments')
        }
        const data = await response.json()
        setEnrollments(data.data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchEnrollments()
  }, [])

  // Filter and calculate real stats from database data
  const activeEnrollments = enrollments.filter(e => e.status === 'Active')
  const activeCourses = activeEnrollments.length
  const completedCourses = enrollments.filter(e => e.status === 'Completed').length
  const totalCourses = enrollments.length

  const learningStats: LearningStats[] = [
    {
      title: "Courses Enrolled",
      value: totalCourses.toString(),
      icon: <BookOpen className="h-5 w-5 text-blue-600" />,
      bgColor: "bg-blue-50"
    },
    {
      title: "Active Courses",
      value: activeCourses.toString(),
      icon: <Clock className="h-5 w-5 text-green-600" />,
      bgColor: "bg-green-50"
    },
    {
      title: "Completed",
      value: completedCourses.toString(),
      icon: <Target className="h-5 w-5 text-purple-600" />,
      bgColor: "bg-purple-50"
    },
  ]
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="text-center">
          <div className="text-red-600 mb-2">⚠️ Error loading dashboard</div>
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              My Learning Dashboard
            </h2>
            <p className="text-gray-600">Track your progress and continue learning - {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 mb-1">Active Courses</div>
            <div className="text-lg font-medium text-gray-900">{activeCourses}</div>
          </div>
        </div>
      </div>

      {/* Learning Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {learningStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Courses */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold">My Courses</h3>
          </div>
          <div className="space-y-4">
            {activeEnrollments.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No active courses</p>
                <p className="text-sm text-gray-400 mt-2">Browse available courses to enroll</p>
              </div>
            ) : (
              activeEnrollments.map((enrollment) => (
                <div key={enrollment.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{enrollment.course.name}</h4>
                      <p className="text-sm text-gray-600">
                        {enrollment.course.instructor ? enrollment.course.instructor.name : 'Instructor not assigned'}
                      </p>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-2">
                        {enrollment.course.level}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        enrollment.status === 'Completed'
                          ? 'bg-green-100 text-green-800'
                          : enrollment.status === 'Active'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {enrollment.status}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">Category</span>
                      <span className="text-sm font-medium text-gray-900">{enrollment.course.category}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: enrollment.status === 'Completed' ? '100%' : '50%' }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Schedule: {enrollment.course.schedule}</span>
                    <span>Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  )
}
