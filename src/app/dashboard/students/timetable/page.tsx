"use client"

import { useState, useEffect } from "react"
import {
  Calendar,
  Clock,
  User,
  MapPin,
  BookOpen,
  ArrowLeft,
  Loader2
} from "lucide-react"

import { Button } from "@/components/ui/button"

// Time slots for the timetable grid
const timeSlots = [
  "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"
]

// Helper function to parse schedule strings and extract time/day information
const parseSchedule = (scheduleString: string) => {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
  const dayAbbrevs = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

  let scheduleDays: string[] = []
  let timeInfo = ""

  // Extract days from schedule string
  dayAbbrevs.forEach((abbr, index) => {
    if (scheduleString.toLowerCase().includes(abbr.toLowerCase())) {
      scheduleDays.push(days[index])
    }
  })

  // Extract time information (looking for time patterns)
  const timeMatch = scheduleString.match(/(\d{1,2}:\d{2}\s*(?:AM|PM))|(\d{1,2}\s*(?:AM|PM))/i)
  if (timeMatch) {
    timeInfo = timeMatch[0]
  }

  return { days: scheduleDays, time: timeInfo }
}

// Helper function to get time slot index
const getTimeSlotIndex = (timeString: string) => {
  const hour = parseInt(timeString.match(/\d{1,2}/)?.[0] || "8")
  const isPM = timeString.toLowerCase().includes("pm")
  const adjustedHour = isPM && hour !== 12 ? hour + 12 : hour === 12 && !isPM ? 0 : hour

  // Find closest time slot
  let closestIndex = 0
  let minDiff = Infinity

  timeSlots.forEach((slot, index) => {
    const slotHour = parseInt(slot.match(/\d{1,2}/)?.[0] || "8")
    const slotIsPM = slot.toLowerCase().includes("pm")
    const slotAdjustedHour = slotIsPM && slotHour !== 12 ? slotHour + 12 : slotHour === 12 && !slotIsPM ? 0 : slotHour

    const diff = Math.abs(adjustedHour - slotAdjustedHour)
    if (diff < minDiff) {
      minDiff = diff
      closestIndex = index
    }
  })

  return closestIndex
}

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

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

export default function StudentTimetablePage() {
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

  const activeEnrollments = enrollments.filter(e => e.status === 'Active')

  const getCoursesForDay = (day: string) => {
    return activeEnrollments.filter(enrollment => {
      const schedule = enrollment.course.schedule.toLowerCase()
      // Check if the schedule contains the day (Mon, Tue, Wed, etc.)
      return schedule.includes(day.toLowerCase().substring(0, 3)) // Match first 3 letters (Mon, Tue, Wed)
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800 border-green-200"
      case "Completed": return "bg-blue-100 text-blue-800 border-blue-200"
      case "Dropped": return "bg-red-100 text-red-800 border-red-200"
      default: return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Simple Header skeleton */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="h-6 w-6 bg-gray-300 rounded animate-pulse"></div>
            <div>
              <div className="h-5 w-32 bg-gray-300 rounded animate-pulse mb-1"></div>
              <div className="h-4 w-48 bg-gray-300 rounded animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Simple Timetable skeleton */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {/* Days Header skeleton */}
          <div className="bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-7">
              <div className="p-4 border-r border-gray-200">
                <div className="h-4 w-12 bg-gray-300 rounded animate-pulse"></div>
              </div>
              {weekdays.map((day) => (
                <div key={day} className="p-4 border-r border-gray-200 last:border-r-0">
                  <div className="h-4 w-16 bg-gray-300 rounded animate-pulse mx-auto mb-1"></div>
                  <div className="h-3 w-12 bg-gray-300 rounded animate-pulse mx-auto"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Time slots skeleton */}
          {timeSlots.map((timeSlot) => (
            <div key={timeSlot} className="grid grid-cols-7 border-b border-gray-200 last:border-b-0">
              <div className="p-4 border-r border-gray-200 bg-gray-50">
                <div className="h-3 w-16 bg-gray-300 rounded animate-pulse"></div>
              </div>
              {weekdays.map((day) => (
                <div key={`${day}-${timeSlot}`} className="p-2 border-r border-gray-200 last:border-r-0 min-h-[80px]">
                  <div className="bg-gray-200 border border-gray-300 rounded-lg p-3 mb-1">
                    <div className="h-3 w-20 bg-gray-300 rounded animate-pulse mb-1"></div>
                    <div className="h-3 w-16 bg-gray-300 rounded animate-pulse mb-1"></div>
                    <div className="h-3 w-14 bg-gray-300 rounded animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <Calendar className="h-6 w-6 text-gray-600" />
            <h1 className="text-xl font-semibold text-gray-900">Weekly Schedule</h1>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-8">
          <div className="text-center">
            <div className="text-red-600 mb-4">⚠️ Error Loading Schedule</div>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="flex gap-3 justify-center">
              <Button
                onClick={() => window.location.reload()}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Try Again
              </Button>
              <Button
                onClick={() => window.location.href = '/dashboard'}
                className="bg-gray-600 hover:bg-gray-700 text-white"
              >
                Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Minimal Header */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calendar className="h-6 w-6 text-gray-600" />
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Weekly Schedule</h1>
              <div className="flex items-center gap-3 text-sm text-gray-600 mt-1">
                <span>
                  {activeEnrollments.length > 0
                    ? `${activeEnrollments.length} active course${activeEnrollments.length > 1 ? 's' : ''}`
                    : 'No active enrollments'
                  }
                </span>
                <span>•</span>
                <span>
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric'
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Timetable Grid */}
      {activeEnrollments.length > 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {/* Simple Days Header */}
          <div className="bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-7">
              <div className="p-4 font-semibold text-gray-700 border-r border-gray-200 flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                Time
              </div>
              {weekdays.map((day, index) => (
                <div
                  key={day}
                  className={`p-4 font-semibold text-center text-gray-700 border-r border-gray-200 last:border-r-0 ${
                    index === new Date().getDay() - 1 ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="text-sm font-medium uppercase tracking-wider">
                    {day.slice(0, 3)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {day}
                  </div>
                  {index === new Date().getDay() - 1 && (
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mx-auto mt-1"></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Simple Time Slots */}
          {timeSlots.map((timeSlot, timeIndex) => {
            const isCurrentTime = () => {
              const now = new Date()
              const currentHour = now.getHours()
              const slotHour = parseInt(timeSlot.match(/\d{1,2}/)?.[0] || "8")
              const isPM = timeSlot.toLowerCase().includes("pm")
              const slotAdjustedHour = isPM && slotHour !== 12 ? slotHour + 12 : slotHour === 12 && !isPM ? 0 : slotHour
              return currentHour === slotAdjustedHour
            }

            return (
              <div
                key={timeSlot}
                className={`grid grid-cols-7 border-b border-gray-200 last:border-b-0 ${
                  isCurrentTime() ? 'bg-blue-50' : ''
                }`}
              >
                {/* Time Label */}
                <div className={`p-4 text-sm border-r border-gray-200 bg-gray-50 flex items-center ${
                  isCurrentTime() ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-600'
                }`}>
                  <span>{timeSlot}</span>
                  {isCurrentTime() && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full ml-2"></div>
                  )}
                </div>

                {/* Course Cells */}
                {weekdays.map((day) => {
                  const dayCourses = getCoursesForDay(day)
                  const coursesAtTime = dayCourses.filter(course => {
                    const scheduleInfo = parseSchedule(course.course.schedule)
                    const courseTimeIndex = getTimeSlotIndex(scheduleInfo.time)
                    return courseTimeIndex === timeIndex
                  })

                  return (
                    <div
                      key={`${day}-${timeSlot}`}
                      className={`p-2 border-r border-gray-200 last:border-r-0 min-h-[80px] relative ${
                        coursesAtTime.length > 0 ? 'bg-gray-50' : ''
                      }`}
                    >
                      {coursesAtTime.map((enrollment) => (
                        <div
                          key={enrollment.id}
                          className="bg-white border border-gray-300 rounded-lg p-3 mb-1 hover:shadow-sm transition-shadow cursor-pointer"
                        >
                          <div className="text-sm font-semibold text-gray-900 mb-1">
                            {enrollment.course.name}
                          </div>
                          <div className="text-xs text-gray-600 mb-1">
                            {enrollment.course.room || 'TBA'}
                          </div>
                          <div className="text-xs text-gray-600">
                            {enrollment.course.instructor?.name?.split(' ')[0] || 'TBA'}
                          </div>
                          <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full ${
                            enrollment.status === 'Active' ? 'bg-green-100 text-green-800 border border-green-200' :
                            enrollment.status === 'Completed' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                            'bg-red-100 text-red-800 border border-red-200'
                          }`}>
                            {enrollment.status}
                          </span>
                        </div>
                      ))}

                      {/* Empty slot indicator */}
                      {coursesAtTime.length === 0 && (
                        <div className="flex items-center justify-center h-full text-gray-300 text-xs">
                          —
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <div className="text-center max-w-md mx-auto">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Courses</h3>
            <p className="text-gray-600 mb-6">
              You don't have any active course enrollments at the moment.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => window.location.href = '/dashboard/courses/available'}
                className="bg-gray-900 hover:bg-gray-800 text-white"
              >
                Browse Courses
              </Button>
              <Button
                onClick={() => window.location.href = '/dashboard'}
                className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700"
              >
                Dashboard
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Simple Course Details */}
      {activeEnrollments.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Course Details</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeEnrollments.map((enrollment) => (
              <div
                key={enrollment.id}
                className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 text-sm leading-tight">
                    {enrollment.course.name}
                  </h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    enrollment.status === 'Active' ? 'bg-green-100 text-green-800' :
                    enrollment.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {enrollment.status}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    <span>{enrollment.course.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3 w-3" />
                    <span>{enrollment.course.room || 'TBA'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-3 w-3" />
                    <span>{enrollment.course.instructor?.name || 'TBA'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Duration:</span>
                    <span>{enrollment.course.duration}</span>
                  </div>
                </div>

                {enrollment.course.description && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {enrollment.course.description}
                    </p>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
                  <div className="text-xs text-gray-500">
                    Level: {enrollment.course.level}
                  </div>
                  <div className="text-sm font-bold text-gray-900">
                    ${enrollment.course.fee}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
