"use client"

import { useState } from "react"
import axios from "axios"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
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
import { Input } from "@/components/ui/input"
import { toast } from "sonner"

interface AddStudentDialogProps {
  onStudentAdded: () => void
}

interface StudentCredentials {
  email: string
  password: string
}

export default function AddStudentDialog({ onStudentAdded }: AddStudentDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isCredentialsDialogOpen, setIsCredentialsDialogOpen] = useState(false)
  const [generatedCredentials, setGeneratedCredentials] = useState<StudentCredentials | null>(null)
  const [newStudent, setNewStudent] = useState({
    name: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    level: "",
    password: "",
  })

  const handleAddStudent = async () => {
    try {
      const studentData = {
        name: newStudent.name,
        email: newStudent.email,
        password: newStudent.password,
        phone: newStudent.phone || null,
        dateOfBirth: newStudent.dateOfBirth ? new Date(newStudent.dateOfBirth).toISOString() : null,
        address: newStudent.address || null,
        level: newStudent.level,
      }

      const response = await axios.post('/api/students', studentData)

      if (response.data.success) {
        // Show generated credentials if available
        if (response.data.credentials) {
          setGeneratedCredentials(response.data.credentials)
          setIsCredentialsDialogOpen(true)
        }

        // Reset form
        setNewStudent({
          name: "",
          email: "",
          phone: "",
          dateOfBirth: "",
          address: "",
          level: "",
          password: "",
        })

        setIsOpen(false)
        onStudentAdded()
        toast.success('Student created successfully!')
      } else {
        toast.error(response.data.error || 'Failed to create student')
      }
    } catch (error) {
      console.error('Error creating student:', error)
      toast.error('Failed to create student')
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button className="bg-gray-900 hover:bg-gray-800">
            <Plus className="h-4 w-4 mr-2" />
            Add New Student
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
            <DialogDescription>
              Enter the student's information to add them to the system.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div>
              <Label htmlFor="student-name">Full Name *</Label>
              <Input
                id="student-name"
                value={newStudent.name}
                onChange={(e) => setNewStudent(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter full name"
              />
            </div>
            <div>
              <Label htmlFor="student-email">Email Address *</Label>
              <Input
                id="student-email"
                type="email"
                value={newStudent.email}
                onChange={(e) => setNewStudent(prev => ({ ...prev, email: e.target.value }))}
                placeholder="student@britannica.edu"
              />
            </div>
            <div>
              <Label htmlFor="student-password">Password *</Label>
              <Input
                id="student-password"
                type="password"
                value={newStudent.password}
                onChange={(e) => setNewStudent(prev => ({ ...prev, password: e.target.value }))}
                placeholder="Enter password for student login"
              />
            </div>
            <div>
              <Label htmlFor="student-phone">Phone Number</Label>
              <Input
                id="student-phone"
                value={newStudent.phone}
                onChange={(e) => setNewStudent(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+1 234 567 8900"
              />
            </div>
            <div>
              <Label htmlFor="student-level">English Level *</Label>
              <select
                id="student-level"
                value={newStudent.level}
                onChange={(e) => setNewStudent(prev => ({ ...prev, level: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <option value="">Select level</option>
                <option value="Beginner (A1)">Beginner (A1)</option>
                <option value="Elementary (A2)">Elementary (A2)</option>
                <option value="Pre-Intermediate (B1)">Pre-Intermediate (B1)</option>
                <option value="Intermediate (B2)">Intermediate (B2)</option>
                <option value="Upper-Intermediate (C1)">Upper-Intermediate (C1)</option>
                <option value="Advanced (C2)">Advanced (C2)</option>
              </select>
            </div>
            <div>
              <Label htmlFor="student-dob">Date of Birth</Label>
              <Input
                id="student-dob"
                type="date"
                value={newStudent.dateOfBirth}
                onChange={(e) => setNewStudent(prev => ({ ...prev, dateOfBirth: e.target.value }))}
              />
            </div>
            <div className="col-span-2">
              <Label htmlFor="student-address">Address</Label>
              <Input
                id="student-address"
                value={newStudent.address}
                onChange={(e) => setNewStudent(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Enter address"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddStudent}
              disabled={!newStudent.name || !newStudent.email || !newStudent.level || !newStudent.password}
              className="bg-gray-900 hover:bg-gray-800"
            >
              Add Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Credentials Dialog */}
      <Dialog open={isCredentialsDialogOpen} onOpenChange={setIsCredentialsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-green-600">Student Account Created! 🎉</DialogTitle>
            <DialogDescription>
              The student can now log in with the provided credentials. Please share these credentials with the student securely.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Email Address</label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={generatedCredentials?.email || ''}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white text-sm font-mono"
                  />
                  <Button
                    onClick={() => navigator.clipboard.writeText(generatedCredentials?.email || '')}
                    size="sm"
                    variant="outline"
                  >
                    Copy
                  </Button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Password</label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={generatedCredentials?.password || ''}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white text-sm font-mono"
                  />
                  <Button
                    onClick={() => navigator.clipboard.writeText(generatedCredentials?.password || '')}
                    size="sm"
                    variant="outline"
                  >
                    Copy
                  </Button>
                </div>
              </div>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Important:</strong> Share these credentials with the student securely.
                They can change their password after logging in.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                setIsCredentialsDialogOpen(false)
                setGeneratedCredentials(null)
              }}
              className="bg-green-600 hover:bg-green-700"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
