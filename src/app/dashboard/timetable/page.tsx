"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Calendar, Clock, Users, User } from "lucide-react"

interface StudentData {
  id: string;
  name: string;
  email: string;
  phone: string;
  level: string;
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
  instructor?: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface EnrollmentData {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
  status: string;
  course: CourseData;
  student: StudentData;
}

export default function AdminTimetablePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [students, setStudents] = useState<StudentData[]>([])
  const [enrollments, setEnrollments] = useState<EnrollmentData[]>([])
  const [selectedStudent, setSelectedStudent] = useState<string>("")
  const [selectedDay, setSelectedDay] = useState("Monday")
  const [view, setView] = useState<"weekly" | "daily">("weekly")
  const [currentUser, setCurrentUser] = useState<any>(null)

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
        setUserRole(role)

        // Only show timetable for admin
        if (role !== 'admin') {
          // For non-admin users, redirect to their specific timetable
          if (role === 'student') {
            router.replace('/dashboard/students/timetable')
          } else if (role === 'instructor') {
            router.replace('/dashboard/instructors/timetable')
          }
          return
        }

        // Fetch all students
        const studentsResponse = await fetch('/api/students')
        if (!studentsResponse.ok) {
          throw new Error('Failed to fetch students')
        }

        const studentsData = await studentsResponse.json()
        setStudents(studentsData.data || [])

        // Fetch all enrollments with course details
        const enrollmentsResponse = await fetch('/api/student-enrollments')
        if (!enrollmentsResponse.ok) {
          throw new Error('Failed to fetch enrollments')
        }

        const enrollmentsData = await enrollmentsResponse.json()
        setEnrollments(enrollmentsData.data || [])

        // Select first student by default
        if (studentsData.data && studentsData.data.length > 0) {
          setSelectedStudent(studentsData.data[0].id)
        }
      } catch (err) {
        console.error('Error fetching data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  // Get student enrollments (courses) for selected student
  const selectedStudentData = students.find(student => student.id === selectedStudent)
  const studentEnrollments = enrollments.filter(enrollment => enrollment.studentId === selectedStudent)

  const filteredData = view === "weekly"
    ? studentEnrollments
    : studentEnrollments.filter(enrollment => {
        const schedule = enrollment.course.schedule.toLowerCase()
        return schedule.includes(selectedDay.toLowerCase().substring(0, 3))
      })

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
    Monday: filteredData.filter(enrollment => enrollment.course.schedule.toLowerCase().includes('mon')),
    Tuesday: filteredData.filter(enrollment => enrollment.course.schedule.toLowerCase().includes('tue')),
    Wednesday: filteredData.filter(enrollment => enrollment.course.schedule.toLowerCase().includes('wed')),
    Thursday: filteredData.filter(enrollment => enrollment.course.schedule.toLowerCase().includes('thu')),
    Friday: filteredData.filter(enrollment => enrollment.course.schedule.toLowerCase().includes('fri')),
    Saturday: filteredData.filter(enrollment => enrollment.course.schedule.toLowerCase().includes('sat')),
    Sunday: filteredData.filter(enrollment => enrollment.course.schedule.toLowerCase().includes('sun'))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading student timetables...</p>
        </div>
      </div>
    )
  }

  // Redirect non-admin users
  if (userRole && userRole !== 'admin') {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold mb-4">Student Timetables</h2>
        <p className="text-gray-600">View and manage individual student course schedules...</p>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Student Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Student
            </label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Choose a student...</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} - {student.level}
                </option>
              ))}
            </select>
          </div>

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
        </div>
      </div>

      {/* Student Info */}
      {selectedStudentData && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {selectedStudentData.name}
              </h3>
              <p className="text-sm text-gray-600">
                Level: {selectedStudentData.level} • Email: {selectedStudentData.email}
              </p>
              <p className="text-sm text-gray-600">
                Enrolled in {studentEnrollments.length} course(s)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Timetable Display */}
      {selectedStudent && (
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
                        {dayCourses.map((enrollment) => (
                          <div key={enrollment.id} className="bg-blue-50 p-3 rounded-lg">
                            <p className="font-medium text-sm text-blue-900">
                              {enrollment.course.name}
                            </p>
                            <p className="text-xs text-blue-600">
                              {enrollment.course.schedule}
                            </p>
                            <p className="text-xs text-blue-500">
                              Room: {enrollment.course.room}
                            </p>
                            <p className="text-xs text-blue-500">
                              Instructor: {enrollment.course.instructor?.name || 'TBA'}
                            </p>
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
                      const timeA = parseTime(a.course.schedule)
                      const timeB = parseTime(b.course.schedule)
                      if (!timeA || !timeB) return 0
                      return (timeA.hour * 60 + timeA.minute) - (timeB.hour * 60 + timeB.minute)
                    })
                    .map((enrollment) => (
                      <div key={enrollment.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">
                              {enrollment.course.name}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {enrollment.course.description}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {enrollment.course.schedule}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Room: {enrollment.course.room}
                              </span>
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {enrollment.course.instructor?.name || 'Instructor TBA'}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              enrollment.status === 'Active'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {enrollment.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {selectedStudent && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Course Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {studentEnrollments.map((enrollment) => (
              <div key={enrollment.id} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">
                  {enrollment.course.name}
                </h4>
                <p className="text-sm text-gray-600 mb-3">
                  {enrollment.course.category} • {enrollment.course.level}
                </p>
                <div className="space-y-1 text-xs text-gray-500">
                  <p>Duration: {enrollment.course.duration}</p>
                  <p>Schedule: {enrollment.course.schedule}</p>
                  <p>Room: {enrollment.course.room}</p>
                  <p>Instructor: {enrollment.course.instructor?.name || 'TBA'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
