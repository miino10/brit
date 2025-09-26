"use client"
import {
    Users,
    BookOpen,
    Calendar,
    TrendingUp,
    Clock,
    Award,
    UserCheck,
    GraduationCap,
    Target,
    FileText,
    Trophy,
    Loader2
  } from "lucide-react"
import { useEffect, useState } from "react"
import { fetchDashboardData, DashboardStats, RecentActivity, UpcomingClass, ProficiencyStat } from "@/lib/dashboard"

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([])
  const [upcomingClasses, setUpcomingClasses] = useState<UpcomingClass[]>([])
  const [proficiencyStats, setProficiencyStats] = useState<ProficiencyStat[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true)
        const data = await fetchDashboardData()
        setStats(data.stats)
        setRecentActivities(data.recentActivities)
        setUpcomingClasses(data.upcomingClasses)
        setProficiencyStats(data.proficiencyStats)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load dashboard data</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  const statCards = [
    {
      title: "Total Students",
      value: stats?.totalStudents?.toString() || "0",
      change: stats ? `${stats.totalStudents} enrolled` : "No data",
      icon: <Users className="h-5 w-5" />,
      color: "text-blue-600"
    },
    {
      title: "Active Courses",
      value: stats?.activeCourses?.toString() || "0",
      change: "Currently running",
      icon: <BookOpen className="h-5 w-5" />,
      color: "text-green-600"
    },
    {
      title: "IELTS Students",
      value: stats?.ieltsStudents?.toString() || "0",
      change: "In IELTS programs",
      icon: <Award className="h-5 w-5" />,
      color: "text-purple-600"
    },
    {
      title: "Revenue",
      value: stats ? `$${stats.monthlyRevenue.toLocaleString()}` : "$0",
      change: "Total enrollment fees",
      icon: <TrendingUp className="h-5 w-5" />,
      color: "text-orange-600"
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Admin Dashboard
            </h2>
            <p className="text-gray-600">
              English Language Excellence - {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Today's Overview</div>
            <div className="text-lg font-medium text-gray-900">
              {upcomingClasses.length} classes scheduled
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-600 mt-1">{stat.change}</p>
              </div>
              <div className={`p-2 rounded-lg bg-gray-50 ${stat.color}`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold">Today's Schedule</h3>
          </div>
          <div className="space-y-3">
            {upcomingClasses.length > 0 ? (
              upcomingClasses.map((course, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{course.course}</h4>
                    <p className="text-sm text-gray-600">{course.teacher}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {course.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {course.students} students
                      </span>
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {course.level}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No classes scheduled for today</p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-semibold">Recent Activity</h3>
          </div>
          <div className="space-y-3">
            {recentActivities.length > 0 ? (
              recentActivities.slice(0, 6).map((activity, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-green-50 text-green-600">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No recent activity</p>
            )}
          </div>
        </div>
      </div>

      {/* English Proficiency Levels */}
      {proficiencyStats.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="h-5 w-5 text-gray-600" />
            <h3 className="text-lg font-semibold">English Proficiency Levels</h3>
          </div>
          <div className="space-y-3">
            {proficiencyStats.map((level, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-20 text-sm font-medium text-gray-600">
                  {level.level}
                </div>
                <div className="flex-1">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${level.percentage}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-900">
                  {level.students}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

     
    </div>
  )
}
  