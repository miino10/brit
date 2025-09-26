"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import {
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Users,
  Clock,
  Calendar,
  DollarSign,
  BookOpen,
  Award,
  Target,
  GraduationCap
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { useSession } from "@/lib/auth-client"
import AddCourseDialog from "@/app/components/AddCourseDialog"

interface Course {
  id: string
  name: string
  description: string | null
  category: string
  level: string
  duration: string
  schedule: string
  fee: number
  maxStudents: number
  currentStudents: number
  status: string
  room: string | null
  instructorId: string
  instructor?: {
    id: string
    name: string
    email: string
  }
  createdAt: string
  updatedAt: string
}

interface Instructor {
  id: string
  name: string
  email: string
  phone: string | null
  bio: string | null
  specialization: string | null
  experienceYears: number | null
  image: string | null
  createdAt: string
  updatedAt: string
}


export default function CoursesPage() {
  const [session, setSession] = useState<any>(null)

  // Fetch session data on component mount
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch('/api/auth/session')
        if (response.ok) {
          const sessionData = await response.json()
          setSession(sessionData)
        } else {
          console.error('Failed to fetch session')
          setSession({ user: null })
        }
      } catch (error) {
        console.error('Error fetching session:', error)
        setSession({ user: null })
      }
    }

    fetchSession()
  }, [])

  // Redirect users to appropriate pages based on their role
  useEffect(() => {
    if (session !== null && session.user) {
      const userRole = session.user.role || 'student'

      if (userRole === 'admin') {
        // Admins stay on this page for course management
        return
      } else if (userRole === 'instructor') {
        // Instructors go to their dashboard
        window.location.href = '/dashboard/courses'
      } else if (userRole === 'student') {
        // Students go to available courses by default
        window.location.href = '/dashboard/courses/available'
      }
    }
  }, [session])

  const userRole = session?.user?.role || 'student'

  // Show loading state while redirecting
  if (session === null) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Admin course management page
  if (userRole === 'admin') {
    return <AdminCoursesPage />
  }

  // This shouldn't be reached due to redirects above, but keeping as fallback
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  )
}

// Admin course management component
function AdminCoursesPage() {
  const [session, setSession] = useState<any>(null)
  const pageTitle = 'English Courses'

  const [courses, setCourses] = useState<Course[]>([])
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [editCourse, setEditCourse] = useState({
    name: "",
    description: "",
    category: "",
    level: "",
    duration: "",
    schedule: "",
    instructorId: "",
    fee: "",
    maxStudents: "",
    room: "",
  })
  const [isLoading, setIsLoading] = useState(true)

  // Fetch session data on component mount
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch('/api/auth/session')
        if (response.ok) {
          const sessionData = await response.json()
          setSession(sessionData)
        } else {
          console.error('Failed to fetch session')
          setSession({ user: null })
        }
      } catch (error) {
        console.error('Error fetching session:', error)
        setSession({ user: null })
      }
    }

    fetchSession()
  }, [])

  // Load instructors and courses on component mount
  useEffect(() => {
    if (session !== null && session?.user?.role === 'admin') {
      const loadData = async () => {
        try {
          // Load instructors for admin
          const instructorsResponse = await axios.get('/api/instructors')
          if (instructorsResponse.data.success) {
            setInstructors(instructorsResponse.data.data)
          }

          // Load all courses for admin
          const coursesResponse = await axios.get('/api/courses')
          if (coursesResponse.data.success) {
            setCourses(coursesResponse.data.data)
          }
          console.log("coursesResponse.data.data", coursesResponse.data.data)
        } catch (error: any) {
          console.error('Error loading data:', error)

          // Handle database connection errors
          if (error.message?.includes('too many clients') || error.response?.status === 503) {
            toast.error('Database temporarily unavailable. Please try again in a moment.')
          } else {
          toast.error('Failed to load data')
          }
        } finally {
          setIsLoading(false)
        }
      }
      loadData()
    }
  }, [session])

  const handleCourseAdded = async () => {
    // Reload courses list
    try {
      const coursesResponse = await axios.get('/api/courses')
      if (coursesResponse.data.success) {
        setCourses(coursesResponse.data.data)
      }
    } catch (error: any) {
      console.error('Error reloading courses:', error)

      // Handle database connection errors
      if (error.message?.includes('too many clients') || error.response?.status === 503) {
        toast.error('Database temporarily unavailable. Please refresh the page.')
      }
    }
  }



  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (course.instructor ? course.instructor.name : "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || course.category === filterCategory
    const matchesStatus = filterStatus === "all" || course.status === filterStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  const handleDeleteCourse = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return
    }

    try {
      const response = await axios.delete(`/api/courses/${id}`)

      if (response.data.success) {
        // Remove course from local state
        setCourses(courses.filter(course => course.id !== id))
        toast.success('Course deleted successfully!')
      } else {
        toast.error(response.data.error || 'Failed to delete course')
      }
    } catch (error) {
      console.error('Error deleting course:', error)
      toast.error('Failed to delete course')
    }
  }

  const handleStatusChange = async (id: string, newStatus: Course["status"]) => {
    try {
      const response = await axios.put(`/api/courses/${id}`, { status: newStatus })

      if (response.data.success) {
        // Update course in local state
        setCourses(courses.map(course =>
          course.id === id
            ? { ...course, status: newStatus }
            : course
        ))
        toast.success(`Course ${newStatus.toLowerCase()} successfully!`)
      } else {
        toast.error(response.data.error || 'Failed to update course status')
      }
    } catch (error) {
      console.error('Error updating course status:', error)
      toast.error('Failed to update course status')
    }
  }

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course)
    setEditCourse({
      name: course.name,
      description: course.description || "",
      category: course.category,
      level: course.level,
      duration: course.duration,
      schedule: course.schedule,
      instructorId: course.instructorId,
      fee: course.fee.toString(),
      maxStudents: course.maxStudents.toString(),
      room: course.room || "",
    })
    setIsEditDialogOpen(true)
  }

  const handleSaveEdit = async () => {
    if (!editingCourse) return

    try {
      const courseData = {
        name: editCourse.name,
        description: editCourse.description || null,
        category: editCourse.category,
        level: editCourse.level,
        duration: editCourse.duration,
        schedule: editCourse.schedule,
        instructorId: editCourse.instructorId,
        fee: parseFloat(editCourse.fee),
        maxStudents: parseInt(editCourse.maxStudents),
        room: editCourse.room || null,
      }

      const response = await axios.put(`/api/courses/${editingCourse.id}`, courseData)

      if (response.data.success) {
        // Reload courses to get the updated list
        const coursesResponse = await axios.get('/api/courses')
        if (coursesResponse.data.success) {
          setCourses(coursesResponse.data.data)
        }

        setIsEditDialogOpen(false)
        setEditingCourse(null)
        toast.success('Course updated successfully!')
      } else {
        toast.error(response.data.error || 'Failed to update course')
      }
    } catch (error) {
      console.error('Error updating course:', error)
      toast.error('Failed to update course')
    }
  }


  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800"
      case "Inactive": return "bg-red-100 text-red-800"
      case "Full": return "bg-blue-100 text-blue-800"
      case "Cancelled": return "bg-gray-100 text-gray-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Exam Preparation": return <Award className="h-4 w-4" />
      case "Business English": return <Target className="h-4 w-4" />
      case "General English": return <BookOpen className="h-4 w-4" />
      case "Academic English": return <GraduationCap className="h-4 w-4" />
      case "Speaking Skills": return <Users className="h-4 w-4" />
      case "Grammar": return <BookOpen className="h-4 w-4" />
      default: return <BookOpen className="h-4 w-4" />
    }
  }

  const categories = ["all", ...Array.from(new Set(courses.map(c => c.category)))]

  // Show loading state
  if (session === null || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading courses...</p>
        </div>
      </div>
    )
  }

  // Show instructor dashboard for instructors
  if (session.user?.role === 'instructor') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold mb-4">Course Management</h2>
          <p className="text-gray-600">Manage your courses as an instructor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min space-y-6">

          {/* Header Actions */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">All Courses</h2>
                <p className="text-gray-600 mt-1">Manage all courses and their assignments</p>
              </div>
              <AddCourseDialog instructors={instructors} onCourseAdded={handleCourseAdded} />
            </div>
          </div>

          {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search courses by name, instructor, or category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === "all" ? "All Categories" : category}
                    </option>
                  ))}
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  <option value="all">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Full">Full</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          {/* Courses Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Course</TableHead>
                    <TableHead className="font-semibold">Category</TableHead>
                    <TableHead className="font-semibold">Instructor</TableHead>
                    <TableHead className="font-semibold">Schedule</TableHead>
                    <TableHead className="font-semibold">Students</TableHead>
                    <TableHead className="font-semibold">Fee</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCourses.map((course) => (
                    <TableRow key={course.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${course.category === "Exam Preparation" ? "bg-yellow-100" : course.category === "Business English" ? "bg-blue-100" : course.category === "General English" ? "bg-green-100" : "bg-purple-100"}`}>
                            {getCategoryIcon(course.category)}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{course.name}</div>
                            <div className="text-sm text-gray-500">{course.level}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{course.category}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-600">
                          {course.instructor ? course.instructor.name : "N/A"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-600">
                          <div className="font-medium">{course.schedule}</div>
                          <div className="text-xs text-gray-500">{course.duration}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-gray-400" />
                          <span className="font-medium">{course.currentStudents}/{course.maxStudents}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4 text-gray-400" />
                          <span className="font-medium">{course.fee.toFixed(2)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <select
                          value={course.status}
                          onChange={(e) => handleStatusChange(course.id, e.target.value as Course["status"])}
                          className={`px-2 py-1 rounded-full text-xs font-medium border-0 ${getStatusColor(course.status)}`}
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                          <option value="Full">Full</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleEditCourse(course)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Course
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteCourse(course.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Course
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

    </div>
  )
}
