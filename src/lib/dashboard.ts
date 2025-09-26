export interface DashboardStats {
  totalStudents: number;
  activeCourses: number;
  ieltsStudents: number;
  monthlyRevenue: number;
}

export interface RecentActivity {
  id: string;
  type: 'enrollment' | 'completion' | 'exam' | 'achievement';
  message: string;
  time: string;
}

export interface UpcomingClass {
  id: string;
  course: string;
  teacher: string;
  time: string;
  students: number;
  level: string;
  room: string;
}

export interface ProficiencyStat {
  level: string;
  students: number;
  percentage: number;
}

interface APIResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export async function fetchDashboardData() {
  try {
    const [studentsRes, coursesRes, enrollmentsRes] = await Promise.all([
      fetch('/api/students'),
      fetch('/api/courses'),
      fetch('/api/student-enrollments')
    ]);

    if (!studentsRes.ok || !coursesRes.ok || !enrollmentsRes.ok) {
      throw new Error('Failed to fetch dashboard data');
    }

    const [studentsData, coursesData, enrollmentsData] = await Promise.all([
      studentsRes.json() as Promise<APIResponse<any[]>>,
      coursesRes.json() as Promise<APIResponse<any[]>>,
      enrollmentsRes.json() as Promise<APIResponse<any[]>>
    ]);

    // Calculate stats
    const totalStudents = studentsData.data?.length || 0;
    const activeCourses = coursesData.data?.filter((course) => course.status === 'Active').length || 0;
    const ieltsStudents = enrollmentsData.data?.filter((enrollment) =>
      enrollment.course?.category?.toLowerCase().includes('ielts') ||
      enrollment.course?.name?.toLowerCase().includes('ielts')
    ).length || 0;

    const monthlyRevenue = enrollmentsData.data?.reduce((sum: number, enrollment) => {
      return sum + (enrollment.course?.fee || 0);
    }, 0) || 0;

    // Get recent enrollments for activities
    const recentEnrollments = enrollmentsData.data?.slice(0, 10) || [];

    const recentActivities: RecentActivity[] = recentEnrollments.map((enrollment, index: number) => ({
      id: enrollment.id,
      type: 'enrollment' as const,
      message: `${enrollment.student?.name || 'Student'} enrolled in ${enrollment.course?.name || 'Course'}`,
      time: new Date(enrollment.enrolledAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }));

    // Get upcoming classes (courses with enrollments)
    const upcomingClasses: UpcomingClass[] = coursesData.data?.slice(0, 3).map((course) => ({
      id: course.id,
      course: course.name,
      teacher: course.instructor?.name || 'TBA',
      time: course.schedule,
      students: course.currentStudents || 0,
      level: course.level,
      room: course.room || 'TBA'
    })) || [];

    // Calculate proficiency levels
    const levelCounts = studentsData.data?.reduce((acc: Record<string, number>, student) => {
      const level = student.level || 'Unknown';
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const proficiencyStats: ProficiencyStat[] = Object.entries(levelCounts || {}).map(([level, count]) => ({
      level: level === 'Unknown' ? 'Not Specified' : level,
      students: count as number,
      percentage: totalStudents > 0 ? Math.round((count as number / totalStudents) * 100) : 0
    }));

    return {
      stats: {
        totalStudents,
        activeCourses,
        ieltsStudents,
        monthlyRevenue
      },
      recentActivities,
      upcomingClasses,
      proficiencyStats
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
}
