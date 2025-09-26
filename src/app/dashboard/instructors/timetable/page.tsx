"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Calendar, Clock, Users, User, BookOpen, MapPin, ChevronDown, ChevronUp, Filter } from "lucide-react"

interface InstructorData {
  id: string;
  name: string;
  email: string;
  specialization: string;
  experienceYears?: number;
  bio?: string;
  phone?: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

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
  instructorId: string;
  enrollments: Array<{
    courseId: string;
    studentId: string;
    enrolledAt: string;
    status: string;
    studentName: string | null;
    studentEmail: string | null;
  }>;
  totalEnrollments: number;
  createdAt: string;
  updatedAt: string;
}

export default function InstructorTimetablePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [instructor, setInstructor] = useState<InstructorData | null>(null)
  const [courses, setCourses] = useState<CourseData[]>([])
  const [selectedDay, setSelectedDay] = useState("Monday")
  const [view, setView] = useState<"weekly" | "daily">("weekly")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set())

  useEffect(() => {
    const fetchData = async () => {
      try {
        // First check user role
        const sessionResponse = await fetch('/api/auth/session')
        if (!sessionResponse.ok) {
          throw new Error('Failed to fetch session')
        }

        const sessionData = await sessionResponse.json()

        if (!sessionData.user) {
          router.replace('/login')
          return
        }

        const role = sessionData.user.role

        // Only show timetable for instructors
        if (role !== 'instructor') {
          // For non-instructor users, redirect to their specific timetable
          if (role === 'student') {
            router.replace('/dashboard/students/timetable')
          } else if (role === 'admin') {
            router.replace('/dashboard/timetable')
          }
          return
        }

        // Fetch instructor courses
        const coursesResponse = await fetch('/api/instructor/courses')
        if (!coursesResponse.ok) {
          throw new Error('Failed to fetch courses')
        }

        const coursesData = await coursesResponse.json()
        setCourses(coursesData.data || [])

        // Fetch instructor data from dashboard
        const dashboardResponse = await fetch('/api/instructor/dashboard')
        if (dashboardResponse.ok) {
          const dashboardData = await dashboardResponse.json()
          setInstructor(dashboardData.data.instructor)
        }

      } catch (err) {
        console.error('Error fetching data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  // Parse time from schedule string
  const parseTime = (schedule: string) => {
    const timeMatch = schedule.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
    if (!timeMatch) return null
    return {
      hour: parseInt(timeMatch[1]),
      minute: parseInt(timeMatch[2]),
      period: timeMatch[3].toUpperCase()
    }
  }

  // Group courses by day for weekly view
  const coursesByDay = {
    Monday: courses.filter(course => course.schedule.toLowerCase().includes('mon')),
    Tuesday: courses.filter(course => course.schedule.toLowerCase().includes('tue')),
    Wednesday: courses.filter(course => course.schedule.toLowerCase().includes('wed')),
    Thursday: courses.filter(course => course.schedule.toLowerCase().includes('thu')),
    Friday: courses.filter(course => course.schedule.toLowerCase().includes('fri')),
    Saturday: courses.filter(course => course.schedule.toLowerCase().includes('sat')),
    Sunday: courses.filter(course => course.schedule.toLowerCase().includes('sun'))
  }

  const filteredData = courses
    .filter(course => statusFilter === "all" || course.status.toLowerCase() === statusFilter.toLowerCase())
    .filter(course => {
      if (view === "weekly") return true
      const schedule = course.schedule.toLowerCase()
      return schedule.includes(selectedDay.toLowerCase().substring(0, 3))
    })

  // Toggle course expansion
  const toggleCourseExpansion = (courseId: string) => {
    const newExpanded = new Set(expandedCourses)
    if (newExpanded.has(courseId)) {
      newExpanded.delete(courseId)
    } else {
      newExpanded.add(courseId)
    }
    setExpandedCourses(newExpanded)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading instructor timetable...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold mb-4">My Teaching Schedule</h2>
        <p className="text-gray-600">View and manage your course schedules and student enrollments...</p>
      </div>

      {/* Instructor Info */}
      {instructor && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900">
                {instructor.name}
              </h3>
              <p className="text-sm text-gray-600">
                {instructor.specialization} • {instructor.experienceYears ? `${instructor.experienceYears} years experience` : 'Instructor'}
              </p>
              <p className="text-sm text-gray-600">
                Email: {instructor.email}
              </p>
              <p className="text-sm text-gray-600">
                Teaching {courses.length} course(s) with {courses.reduce((sum, course) => sum + course.totalEnrollments, 0)} total students
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* View Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              View Type
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setView("weekly")}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  view === "weekly"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Weekly
              </button>
              <button
                onClick={() => setView("daily")}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  view === "daily"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Daily
              </button>
            </div>
          </div>

          {/* Day Selection (for daily view) */}
          {view === "daily" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Day
              </label>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter className="h-3 w-3 inline mr-1" />
              Filter by Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Courses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
              <option value="full">Full Only</option>
              <option value="cancelled">Cancelled Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Timetable Display */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        {view === "weekly" ? (
          // Weekly View
          <div>
            <h3 className="text-lg font-semibold mb-4">Weekly Schedule</h3>
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
              {Object.entries(coursesByDay).map(([day, dayCourses]) => (
                <div key={day} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">{day}</h4>
                  {dayCourses.length === 0 ? (
                    <p className="text-sm text-gray-500">No classes</p>
                  ) : (
                    <div className="space-y-2">
                      {dayCourses
                        .sort((a, b) => {
                          const timeA = parseTime(a.schedule)
                          const timeB = parseTime(b.schedule)
                          if (!timeA || !timeB) return 0
                          return (timeA.hour * 60 + timeA.minute) - (timeB.hour * 60 + timeB.minute)
                        })
                        .map((course) => (
                        <div key={course.id} className="bg-blue-50 p-3 rounded-lg">
                          <p className="font-medium text-sm text-blue-900">
                            {course.name}
                          </p>
                          <p className="text-xs text-blue-600">
                            {course.schedule}
                          </p>
                          <p className="text-xs text-blue-500">
                            Room: {course.room}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-blue-500 flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {course.totalEnrollments}/{course.maxStudents}
                            </span>
                            <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${
                              course.status === 'Active'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {course.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          // Daily View
          <div>
            <h3 className="text-lg font-semibold mb-4">{selectedDay} Schedule</h3>
            {filteredData.length === 0 ? (
              <p className="text-gray-500">No classes scheduled for {selectedDay}</p>
            ) : (
              <div className="space-y-4">
                {filteredData
                  .sort((a, b) => {
                    const timeA = parseTime(a.schedule)
                    const timeB = parseTime(b.schedule)
                    if (!timeA || !timeB) return 0
                    return (timeA.hour * 60 + timeA.minute) - (timeB.hour * 60 + timeB.minute)
                  })
                  .map((course) => (
                    <div key={course.id} className="border border-gray-200 rounded-lg">
                      <div className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold text-gray-900">
                                {course.name}
                              </h4>
                              <button
                                onClick={() => toggleCourseExpansion(course.id)}
                                className="text-blue-600 hover:text-blue-800 p-1"
                              >
                                {expandedCourses.has(course.id) ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">
                              {course.description}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {course.schedule}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                Room: {course.room}
                              </span>
                              <span className="flex items-center gap-1">
                                <BookOpen className="h-3 w-3" />
                                {course.category} • {course.level}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {course.totalEnrollments}/{course.maxStudents} students
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              course.status === 'Active'
                                ? 'bg-green-100 text-green-800'
                                : course.status === 'Full'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {course.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Expandable student list */}
                      {expandedCourses.has(course.id) && (
                        <div className="border-t border-gray-200 p-4 bg-gray-50">
                          <h5 className="font-medium text-gray-900 mb-3">
                            Enrolled Students ({course.totalEnrollments})
                          </h5>
                          {course.enrollments.length === 0 ? (
                            <p className="text-sm text-gray-500">No students enrolled yet</p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                              {course.enrollments.map((enrollment) => (
                                <div key={enrollment.studentId} className="bg-white p-3 rounded-lg border">
                                  <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                      <User className="h-4 w-4 text-blue-600" />
                                    </div>
                                    <div>
                                      <p className="font-medium text-sm text-gray-900">
                                        {enrollment.studentName || 'Unknown Student'}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {enrollment.studentEmail}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Course Overview */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">Course Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => (
            <div key={course.id} className="border border-gray-200 rounded-lg">
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <h4 className="font-medium text-gray-900">
                    {course.name}
                  </h4>
                  {course.totalEnrollments > 0 && (
                    <button
                      onClick={() => toggleCourseExpansion(course.id)}
                      className="text-blue-600 hover:text-blue-800 p-1"
                    >
                      {expandedCourses.has(course.id) ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  {course.category} • {course.level}
                </p>
                <div className="space-y-1 text-xs text-gray-500">
                  <p>Duration: {course.duration}</p>
                  <p>Schedule: {course.schedule}</p>
                  <p>Room: {course.room}</p>
                  <p>Students: {course.totalEnrollments}/{course.maxStudents}</p>
                  <p>Status: {course.status}</p>
                </div>
              </div>

              {/* Expandable student list in overview */}
              {expandedCourses.has(course.id) && (
                <div className="border-t border-gray-200 p-4 bg-gray-50">
                  <h5 className="font-medium text-gray-900 mb-3 text-sm">
                    Enrolled Students ({course.totalEnrollments})
                  </h5>
                  {course.enrollments.length === 0 ? (
                    <p className="text-xs text-gray-500">No students enrolled yet</p>
                  ) : (
                    <div className="space-y-2">
                      {course.enrollments.slice(0, 5).map((enrollment) => (
                        <div key={enrollment.studentId} className="bg-white p-2 rounded border">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                              <User className="h-3 w-3 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-xs text-gray-900">
                                {enrollment.studentName || 'Unknown Student'}
                              </p>
                              <p className="text-xs text-gray-500">
                                {enrollment.studentEmail}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {course.enrollments.length > 5 && (
                        <p className="text-xs text-gray-500 text-center">
                          +{course.enrollments.length - 5} more students
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {courses.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Courses Assigned</h3>
          <p className="text-gray-600">You don't have any courses assigned yet. Contact the admin to assign courses to you.</p>
        </div>
      )}
    </div>
  )
}