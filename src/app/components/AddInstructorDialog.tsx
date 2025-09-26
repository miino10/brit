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

interface AddInstructorDialogProps {
  onInstructorAdded: () => void
}

interface InstructorCredentials {
  email: string
  password: string
}

export default function AddInstructorDialog({ onInstructorAdded }: AddInstructorDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isCredentialsDialogOpen, setIsCredentialsDialogOpen] = useState(false)
  const [generatedCredentials, setGeneratedCredentials] = useState<InstructorCredentials | null>(null)
  const [newInstructor, setNewInstructor] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    experienceYears: "",
    bio: "",
    password: "",
  })

  const handleAddInstructor = async () => {
    try {
      const instructorData = {
        name: newInstructor.name,
        email: newInstructor.email,
        password: newInstructor.password,
        phone: newInstructor.phone || null,
        specialization: newInstructor.specialization,
        experienceYears: newInstructor.experienceYears ? parseInt(newInstructor.experienceYears) : null,
        bio: newInstructor.bio || null,
      }

      const response = await axios.post('/api/instructors', instructorData)

      if (response.data.success) {
        // Show generated credentials if available
        if (response.data.credentials) {
          setGeneratedCredentials(response.data.credentials)
          setIsCredentialsDialogOpen(true)
        }

        // Reset form
        setNewInstructor({
          name: "",
          email: "",
          phone: "",
          specialization: "",
          experienceYears: "",
          bio: "",
          password: "",
        })

        setIsOpen(false)
        onInstructorAdded()
        toast.success('Instructor created successfully!')
      } else {
        toast.error(response.data.error || 'Failed to create instructor')
      }
    } catch (error) {
      console.error('Error creating instructor:', error)
      toast.error('Failed to create instructor')
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button className="bg-gray-900 hover:bg-gray-800">
            <Plus className="h-4 w-4 mr-2" />
            Add New Instructor
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Instructor</DialogTitle>
            <DialogDescription>
              Enter the instructor's information to add them to the system.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div>
              <Label htmlFor="instructor-name">Full Name *</Label>
              <Input
                id="instructor-name"
                value={newInstructor.name}
                onChange={(e) => setNewInstructor(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter full name"
              />
            </div>
            <div>
              <Label htmlFor="instructor-email">Email Address *</Label>
              <Input
                id="instructor-email"
                type="email"
                value={newInstructor.email}
                onChange={(e) => setNewInstructor(prev => ({ ...prev, email: e.target.value }))}
                placeholder="instructor@britannica.edu"
              />
            </div>
            <div>
              <Label htmlFor="instructor-password">Password *</Label>
              <Input
                id="instructor-password"
                type="password"
                value={newInstructor.password}
                onChange={(e) => setNewInstructor(prev => ({ ...prev, password: e.target.value }))}
                placeholder="Enter password for instructor login"
              />
            </div>
            <div>
              <Label htmlFor="instructor-phone">Phone Number</Label>
              <Input
                id="instructor-phone"
                value={newInstructor.phone}
                onChange={(e) => setNewInstructor(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+1 234 567 8900"
              />
            </div>
            <div>
              <Label htmlFor="instructor-specialization">Specialization *</Label>
              <select
                id="instructor-specialization"
                value={newInstructor.specialization}
                onChange={(e) => setNewInstructor(prev => ({ ...prev, specialization: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <option value="">Select specialization</option>
                <option value="IELTS & Academic English">IELTS & Academic English</option>
                <option value="Business English">Business English</option>
                <option value="General English">General English</option>
                <option value="TOEFL & Test Preparation">TOEFL & Test Preparation</option>
                <option value="Academic Writing">Academic Writing</option>
                <option value="Pronunciation & Speaking">Pronunciation & Speaking</option>
                <option value="Grammar & Vocabulary">Grammar & Vocabulary</option>
              </select>
            </div>
            <div>
              <Label htmlFor="instructor-experience">Years of Experience</Label>
              <Input
                id="instructor-experience"
                type="number"
                min="0"
                value={newInstructor.experienceYears}
                onChange={(e) => setNewInstructor(prev => ({ ...prev, experienceYears: e.target.value }))}
                placeholder="5"
              />
            </div>
            <div className="col-span-2">
              <Label htmlFor="instructor-bio">Bio</Label>
              <Input
                id="instructor-bio"
                value={newInstructor.bio}
                onChange={(e) => setNewInstructor(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Brief biography"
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
              onClick={handleAddInstructor}
              disabled={!newInstructor.name || !newInstructor.email || !newInstructor.specialization || !newInstructor.password}
              className="bg-gray-900 hover:bg-gray-800"
            >
              Add Instructor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Credentials Dialog */}
      <Dialog open={isCredentialsDialogOpen} onOpenChange={setIsCredentialsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-green-600">Instructor Account Created! 🎉</DialogTitle>
            <DialogDescription>
              The instructor can now log in with the provided credentials. Please share these credentials with the instructor securely.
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
                <strong>Important:</strong> Share these credentials with the instructor securely.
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
