"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import {
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Mail,
  Phone,
  Calendar,
  Award,
  BookOpen,
  UserPlus,
  Clock,
  X,
  UserX,
  User,
  MapPin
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
import AddStudentDialog from "@/app/components/AddStudentDialog"

interface Student {
  id: string
  name: string
  email: string
  phone: string | null
  dateOfBirth: string | null
  address: string | null
  level: string
  image: string | null
  createdAt: string
  updatedAt: string
}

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

interface Enrollment {
  id: string
  studentId: string
  courseId: string
  enrolledAt: string
  status: string
  createdAt: string
  updatedAt: string
  course: Course
}

export default function StudentsPage() {
  const [session, setSession] = useState<any>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isEnrollDialogOpen, setIsEnrollDialogOpen] = useState(false)
  const [isTimetableDialogOpen, setIsTimetableDialogOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [availableCourses, setAvailableCourses] = useState<Course[]>([])
  const [studentEnrollments, setStudentEnrollments] = useState<Enrollment[]>([])
  const [editStudent, setEditStudent] = useState({
    name: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    level: "",
  })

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

  // Get user role and set page title
  const userRole = session?.user?.role || 'student'
  const pageTitle = userRole === 'admin' ? 'Students Management' : userRole === 'instructor' ? 'My Students' : 'My Profile'

  // Check user role and redirect if necessary
  useEffect(() => {
    if (session !== null && session.user) {
      const userRole = session.user.role || 'student'

      if (userRole === 'student') {
        // Students go to their profile page instead of student management
        window.location.href = '/dashboard/profile'
      }
      // Admin and instructor users can stay on this page - no redirect needed
    }
  }, [session])

  // Load students on component mount
  useEffect(() => {
    if (session !== null && session.user) {
      const userRole = session.user.role || 'student'

      const loadData = async () => {
        try {
          let response;
          if (userRole === 'admin') {
            response = await axios.get('/api/students')
          } else if (userRole === 'instructor') {
            response = await axios.get('/api/instructor/students')
          } else {
            // Students shouldn't load data here - they get redirected
            return
          }

          if (response?.data.success) {
            setStudents(response.data.data)
          }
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

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.level.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const handleDeleteStudent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      return
    }

    try {
      const response = await axios.delete(`/api/students/${id}`)

      if (response.data.success) {
        // Remove student from local state
    setStudents(students.filter(student => student.id !== id))
        toast.success('Student deleted successfully!')
      } else {
        toast.error(response.data.error || 'Failed to delete student')
      }
    } catch (error) {
      console.error('Error deleting student:', error)
      toast.error('Failed to delete student')
    }
  }

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student)
    setEditStudent({
      name: student.name,
      email: student.email,
      phone: student.phone || "",
      dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().split('T')[0] : "",
      address: student.address || "",
      level: student.level,
    })
    setIsEditDialogOpen(true)
  }

  const handleSaveEdit = async () => {
    if (!editingStudent) return

    try {
      const studentData = {
        name: editStudent.name,
        email: editStudent.email,
        phone: editStudent.phone || null,
        dateOfBirth: editStudent.dateOfBirth ? new Date(editStudent.dateOfBirth).toISOString() : null,
        address: editStudent.address || null,
        level: editStudent.level,
      }

      const response = await axios.put(`/api/students/${editingStudent.id}`, studentData)

      if (response.data.success) {
        // Reload students to get the updated list
        const studentsResponse = await axios.get('/api/students')
        if (studentsResponse.data.success) {
          setStudents(studentsResponse.data.data)
        }

        setIsEditDialogOpen(false)
        setEditingStudent(null)
        toast.success('Student updated successfully!')
      } else {
        toast.error(response.data.error || 'Failed to update student')
      }
    } catch (error) {
      console.error('Error updating student:', error)
      toast.error('Failed to update student')
    }
  }

  const handleStudentAdded = async () => {
    // Reload students list
    try {
        const studentsResponse = await axios.get('/api/students')
        if (studentsResponse.data.success) {
          setStudents(studentsResponse.data.data)
        }
    } catch (error: any) {
      console.error('Error reloading students:', error)

      // Handle database connection errors
      if (error.message?.includes('too many clients') || error.response?.status === 503) {
        toast.error('Database temporarily unavailable. Please refresh the page.')
      }
    }
  }

  const handleEnrollStudent = async (student: Student) => {
    setSelectedStudent(student)
    try {
      // Get available courses
      const coursesResponse = await axios.get('/api/courses')
      if (coursesResponse.data.success) {
        const activeCourses = coursesResponse.data.data.filter((course: Course) =>
          course.status === "Active" && course.currentStudents < course.maxStudents
        )
        setAvailableCourses(activeCourses)
      }

      // Get student's current enrollments
      const enrollmentsResponse = await axios.get(`/api/student/${student.id}/enrollments`)
      if (enrollmentsResponse.data.success) {
        setStudentEnrollments(enrollmentsResponse.data.data)
      }
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Failed to load enrollment data')
      return
    }
    setIsEnrollDialogOpen(true)
  }

  const isStudentEnrolledInCourse = (courseId: string) => {
    return studentEnrollments.some(enrollment => enrollment.courseId === courseId)
  }

  const handleEnrollInCourse = async (courseId: string) => {
    if (!selectedStudent) return

    try {
      const enrollmentData = {
        studentId: selectedStudent.id,
        courseId: courseId,
      }

      const response = await axios.post('/api/student-enrollments', enrollmentData)

      if (response.data.success) {
        // Reload the enrollment data to update the UI
        const enrollmentsResponse = await axios.get(`/api/students/${selectedStudent.id}/enrollments`)
        if (enrollmentsResponse.data.success) {
          setStudentEnrollments(enrollmentsResponse.data.data)
        }

        toast.success('Student enrolled successfully!')
      } else {
        toast.error(response.data.error || 'Failed to enroll student')
      }
    } catch (error) {
      console.error('Error enrolling student:', error)
      toast.error('Failed to enroll student')
    }
  }

  const handleUnenrollFromCourse = async (courseId: string) => {
    if (!selectedStudent) return

    if (!confirm('Are you sure you want to unenroll from this course?')) {
      return
    }

    try {
      const response = await axios.delete(`/api/student-enrollments?studentId=${selectedStudent.id}&courseId=${courseId}`)

      if (response.data.success) {
        // Reload the enrollment data to update the UI
        const enrollmentsResponse = await axios.get(`/api/students/${selectedStudent.id}/enrollments`)
        if (enrollmentsResponse.data.success) {
          setStudentEnrollments(enrollmentsResponse.data.data)
        }

        toast.success('Student unenrolled successfully!')
      } else {
        toast.error(response.data.error || 'Failed to unenroll student')
      }
    } catch (error) {
      console.error('Error unenrolling student:', error)
      toast.error('Failed to unenroll student')
    }
  }

  const handleViewTimetable = async (student: Student) => {
    setSelectedStudent(student)
    try {
      const enrollmentsResponse = await axios.get(`/api/students/${student.id}/enrollments`)
      if (enrollmentsResponse.data.success) {
        setStudentEnrollments(enrollmentsResponse.data.data)
      }
    } catch (error) {
      console.error('Error loading student enrollments:', error)
      toast.error('Failed to load student timetable')
      return
    }
    setIsTimetableDialogOpen(true)
  }


  // Show loading state while checking session
  if (session === null || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading students...</p>
        </div>
      </div>
    )
  }

  // Show access denied for non-admin and non-instructor users
  if (session && session.user?.role !== 'admin' && session.user?.role !== 'instructor') {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-600 mb-4">⚠️ Access Denied</div>
          <p className="text-gray-600 mb-4">You don't have permission to view this page.</p>
          <p className="text-sm text-gray-500">Only administrators and instructors can manage students.</p>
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
                <h2 className="text-xl font-semibold">All Students</h2>
                <p className="text-gray-600 mt-1">Manage student records and enrollments</p>
              </div>
              <AddStudentDialog onStudentAdded={handleStudentAdded} />
            </div>
          </div>

          {/* Search */}
      <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search students by name, email, or level..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Students Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Student</TableHead>
                    <TableHead className="font-semibold">Level</TableHead>
                    <TableHead className="font-semibold">Contact</TableHead>
                    <TableHead className="font-semibold">Enrolled</TableHead>
                    <TableHead className="font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-600">
                              {student.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{student.name}</div>
                            <div className="text-sm text-gray-500">{student.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{student.level}</span>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {student.email}
                          </div>
                          {student.phone && (
                            <div className="flex items-center gap-1 mt-1">
                              <Phone className="h-3 w-3" />
                              {student.phone}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-500">
                          {new Date(student.createdAt).toLocaleDateString()}
                        </span>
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
                            <DropdownMenuItem onClick={() => handleEditStudent(student)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Student
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEnrollStudent(student)}>
                              <UserPlus className="mr-2 h-4 w-4" />
                              Enroll in Course
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleViewTimetable(student)}>
                              <Calendar className="mr-2 h-4 w-4" />
                              View Timetable
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteStudent(student.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Remove Student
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
