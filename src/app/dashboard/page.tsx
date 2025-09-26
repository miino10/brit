import { getCurrentUser } from "@/server/user"
import AdminDashboard from "../components/AdminDashboard"
import InstructorDashboard from "../components/InstructorDashboard"
import StudentDashboard from "../components/StudentDashboard"

export default async function DashboardPage() {
  // Get current user data on the server side
  const currentUser = await getCurrentUser()
  const userRole = currentUser?.role || 'student'

  // Render appropriate dashboard based on role
  const renderDashboardContent = () => {
    switch (userRole) {
      case 'admin':
        return <AdminDashboard />
      case 'instructor':
        return <InstructorDashboard />
      case 'student':
      default:
        return <StudentDashboard />
    }
  }

  return renderDashboardContent()
}
