"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Mail,
  Phone,
  Calendar,
  BookOpen,
  GraduationCap,
  Star
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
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
import AddInstructorDialog from "@/app/components/AddInstructorDialog"
import InstructorDashboard from "@/app/components/InstructorDashboard"

interface Instructor {
  id: string
  name: string
  email: string
  phone: string | null
  bio: string | null
  specialization: string
  experienceYears: number | null
  image: string | null
  createdAt: string
  updatedAt: string
}

export default function InstructorsPage() {
  const router = useRouter()
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Admin-specific state
  const [instructors, setInstructors] = useState<Instructor[]>([])
  const [instructorsLoading, setInstructorsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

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
      } finally {
        setLoading(false)
      }
    }

    fetchSession()
  }, [])

  // Load instructors when session is available and user is admin
  useEffect(() => {
    if (session?.user?.role === 'admin') {
      const loadInstructors = async () => {
        try {
          const response = await axios.get('/api/instructors')

          if (response.data.success) {
            setInstructors(response.data.data)
          } else {
            toast.error('Failed to load instructors')
          }
        } catch (error: any) {
          console.error('Error loading instructors:', error)

          // Handle database connection errors
          if (error.message?.includes('too many clients') || error.response?.status === 503) {
            toast.error('Database temporarily unavailable. Please try again in a moment.')
          } else {
            toast.error('Failed to load instructors')
          }
        } finally {
          setInstructorsLoading(false)
        }
      }

      loadInstructors()
    } else {
      // For non-admin users, we don't need to load instructors
      setInstructorsLoading(false)
    }
  }, [session])

  const handleInstructorAdded = async () => {
    // Reload instructors list
    try {
      const instructorsResponse = await axios.get('/api/instructors')
      if (instructorsResponse.data.success) {
        setInstructors(instructorsResponse.data.data)
      }
    } catch (error: any) {
      console.error('Error reloading instructors:', error)

      // Handle database connection errors
      if (error.message?.includes('too many clients') || error.response?.status === 503) {
        toast.error('Database temporarily unavailable. Please refresh the page.')
      }
    }
  }

  const filteredInstructors = instructors.filter(instructor => {
    const matchesSearch = instructor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         instructor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         instructor.specialization.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const handleDeleteInstructor = async (id: string) => {
    if (!confirm('Are you sure you want to delete this instructor? This action cannot be undone.')) {
      return
    }

    try {
      const response = await axios.delete(`/api/instructors/${id}`)

      if (response.data.success) {
        // Remove instructor from local state
        setInstructors(instructors.filter(instructor => instructor.id !== id))
        toast.success('Instructor deleted successfully!')
      } else {
        toast.error(response.data.error || 'Failed to delete instructor')
      }
    } catch (error) {
      console.error('Error deleting instructor:', error)
      toast.error('Failed to delete instructor')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // If not authenticated, redirect to login
  if (!session?.user) {
    router.replace('/login')
    return null
  }

  // If admin, show instructor management page
  if (session.user.role === 'admin') {
    // Show loading state for instructors
    if (instructorsLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading instructors...</p>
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
              <h2 className="text-xl font-semibold">All Instructors</h2>
              <p className="text-gray-600 mt-1">Manage teaching staff and their assignments</p>
            </div>
            <AddInstructorDialog onInstructorAdded={handleInstructorAdded} />
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search instructors by name, email, or specialization..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Instructors Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold">Instructor</TableHead>
                  <TableHead className="font-semibold">Specialization</TableHead>
                  <TableHead className="font-semibold">Experience</TableHead>
                  <TableHead className="font-semibold">Bio</TableHead>
                  <TableHead className="font-semibold">Joined</TableHead>
                  <TableHead className="font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInstructors.map((instructor) => (
                  <TableRow key={instructor.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-600">
                            {instructor.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{instructor.name}</div>
                          <div className="text-sm text-gray-500 flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {instructor.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{instructor.specialization}</div>
                      <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <Phone className="h-3 w-3" />
                        {instructor.phone || "N/A"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium text-gray-900">{instructor.experienceYears ? `${instructor.experienceYears} years` : "N/A"}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-600">
                        {instructor.bio || "No bio available"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-500">
                        {new Date(instructor.createdAt).toLocaleDateString()}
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
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Instructor
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <GraduationCap className="mr-2 h-4 w-4" />
                            View Courses
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteInstructor(instructor.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Remove Instructor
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

  // For instructors, show their personal dashboard
  return <InstructorDashboard />
}
