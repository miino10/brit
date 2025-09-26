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

interface Instructor {
  id: string
  name: string
  email: string
  specialization: string | null
}

interface AddCourseDialogProps {
  instructors: Instructor[]
  onCourseAdded: () => void
}

export default function AddCourseDialog({ instructors, onCourseAdded }: AddCourseDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [newCourse, setNewCourse] = useState({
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

  const handleAddCourse = async () => {
    try {
      const courseData = {
        name: newCourse.name,
        description: newCourse.description || null,
        category: newCourse.category,
        level: newCourse.level,
        duration: newCourse.duration,
        schedule: newCourse.schedule,
        instructorId: newCourse.instructorId,
        fee: parseFloat(newCourse.fee),
        maxStudents: parseInt(newCourse.maxStudents),
        room: newCourse.room || null,
      }

      const response = await axios.post('/api/courses', courseData)

      if (response.data.success) {
        // Reset form
        setNewCourse({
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

        setIsOpen(false)
        onCourseAdded()
        toast.success('Course created successfully!')
      } else {
        toast.error(response.data.error || 'Failed to create course')
      }
    } catch (error) {
      console.error('Error creating course:', error)
      toast.error('Failed to create course')
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gray-900 hover:bg-gray-800">
          <Plus className="h-4 w-4 mr-2" />
          Add New Course
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Course</DialogTitle>
          <DialogDescription>
            Enter the course information to add it to the system.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
          <div>
            <Label htmlFor="course-name">Course Name *</Label>
            <Input
              id="course-name"
              value={newCourse.name}
              onChange={(e) => setNewCourse(prev => ({ ...prev, name: e.target.value }))}
              placeholder="IELTS Preparation Course"
            />
          </div>
          <div>
            <Label htmlFor="course-category">Category *</Label>
            <select
              id="course-category"
              value={newCourse.category}
              onChange={(e) => setNewCourse(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              <option value="">Select category</option>
              <option value="General English">General English</option>
              <option value="Business English">Business English</option>
              <option value="Academic English">Academic English</option>
              <option value="Exam Preparation">Exam Preparation</option>
              <option value="Speaking Skills">Speaking Skills</option>
              <option value="Grammar">Grammar</option>
            </select>
          </div>
          <div>
            <Label htmlFor="course-level">Level *</Label>
            <select
              id="course-level"
              value={newCourse.level}
              onChange={(e) => setNewCourse(prev => ({ ...prev, level: e.target.value }))}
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
            <Label htmlFor="course-duration">Duration *</Label>
            <Input
              id="course-duration"
              value={newCourse.duration}
              onChange={(e) => setNewCourse(prev => ({ ...prev, duration: e.target.value }))}
              placeholder="8 weeks"
            />
          </div>
          <div>
            <Label htmlFor="course-schedule">Schedule *</Label>
            <Input
              id="course-schedule"
              value={newCourse.schedule}
              onChange={(e) => setNewCourse(prev => ({ ...prev, schedule: e.target.value }))}
              placeholder="Mon, Wed, Fri 10:00 AM - 11:30 AM"
            />
          </div>
          <div>
            <Label htmlFor="course-instructor">Instructor *</Label>
            <select
              id="course-instructor"
              value={newCourse.instructorId}
              onChange={(e) => setNewCourse(prev => ({ ...prev, instructorId: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              <option value="">Select instructor</option>
                  {instructors.map(instructor => (
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.name} - {instructor.specialization || 'No specialization'}
                    </option>
                  ))}
            </select>
          </div>
          <div>
            <Label htmlFor="course-fee">Fee ($) *</Label>
            <Input
              id="course-fee"
              type="number"
              min="0"
              step="0.01"
              value={newCourse.fee}
              onChange={(e) => setNewCourse(prev => ({ ...prev, fee: e.target.value }))}
              placeholder="250.00"
            />
          </div>
          <div>
            <Label htmlFor="course-max-students">Max Students *</Label>
            <Input
              id="course-max-students"
              type="number"
              min="1"
              value={newCourse.maxStudents}
              onChange={(e) => setNewCourse(prev => ({ ...prev, maxStudents: e.target.value }))}
              placeholder="15"
            />
          </div>
          <div>
            <Label htmlFor="course-room">Room</Label>
            <Input
              id="course-room"
              value={newCourse.room}
              onChange={(e) => setNewCourse(prev => ({ ...prev, room: e.target.value }))}
              placeholder="Room 201"
            />
          </div>
          <div className="col-span-2">
            <Label htmlFor="course-description">Description</Label>
            <Input
              id="course-description"
              value={newCourse.description}
              onChange={(e) => setNewCourse(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Course description"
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
            onClick={handleAddCourse}
            disabled={!newCourse.name || !newCourse.category || !newCourse.level || !newCourse.duration || !newCourse.schedule || !newCourse.instructorId || !newCourse.fee || !newCourse.maxStudents}
            className="bg-gray-900 hover:bg-gray-800"
          >
            Add Course
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
