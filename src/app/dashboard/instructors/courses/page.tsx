"use client"

import { useState, useEffect } from "react"
import {
  BookOpen,
 
} from "lucide-react"


interface CourseData {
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
  createdAt: string;
  updatedAt: string;
}

export default function InstructorCoursesPage() {
  const [courses, setCourses] = useState<CourseData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('/api/instructor/dashboard')
        if (!response.ok) {
          throw new Error('Failed to fetch courses')
        }
        const result = await response.json()
        if (result.success) {
          setCourses(result.data.courses || [])
        } else {
          throw new Error(result.error || 'Failed to fetch courses')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

  const activeCourses = courses.filter(course => course.status === 'Active')
  const totalStudents = activeCourses.reduce((sum, course) => sum + (course.currentStudents || 0), 0)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-50 text-green-800 border-green-200"
      case "Inactive": return "bg-gray-50 text-gray-800 border-gray-200"
      case "Full": return "bg-orange-50 text-orange-800 border-orange-200"
      case "Cancelled": return "bg-red-50 text-red-800 border-red-200"
      default: return "bg-gray-50 text-gray-800 border-gray-200"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading courses...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-600 mb-4">⚠️ Error</div>
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">My Courses</h2>
            <p className="text-gray-600 mt-1">
              You are teaching {courses.length} course{courses.length !== 1 ? 's' : ''}
              {activeCourses.length > 0 && ` • ${activeCourses.length} active`}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">{totalStudents}</div>
            <div className="text-sm text-gray-600">Total Students</div>
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      {courses.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-sm transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {course.name}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {course.description}
                  </p>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(course.status)}`}>
                  {course.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <span className="font-medium text-gray-600">Category:</span>
                  <p className="text-gray-900">{course.category}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Level:</span>
                  <p className="text-gray-900">{course.level}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Duration:</span>
                  <p className="text-gray-900">{course.duration}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Schedule:</span>
                  <p className="text-gray-900">{course.schedule}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Room:</span>
                  <p className="text-gray-900">{course.room || 'TBD'}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Fee:</span>
                  <p className="text-gray-900">${course.fee}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-600">Enrollment</span>
                  <span className="text-sm text-gray-600">
                    {course.currentStudents || 0} / {course.maxStudents}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-gray-900 h-2 rounded-full"
                    style={{
                      width: `${course.maxStudents > 0 ? ((course.currentStudents || 0) / course.maxStudents) * 100 : 0}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <div className="text-center">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Courses Assigned</h3>
            <p className="text-gray-500 mb-4">
              You don't have any courses assigned yet. Contact the admin to get courses assigned to you.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
