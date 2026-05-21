'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Calendar,
  Activity,
  DollarSign,
  TrendingUp,
  Clock,
  UserPlus,
  CalendarPlus,
  FileText,
  AlertCircle,
} from 'lucide-react';

interface DashboardStats {
  totalPatients: number;
  todayAppointments: number;
  pendingAppointments: number;
  completedTreatments: number;
  monthlyRevenue: number;
  revenueGrowth: number;
}

interface RecentAppointment {
  id: string;
  patient_name: string;
  appointment_time: string;
  status: string;
  dentist_name: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentAppointments, setRecentAppointments] = useState<RecentAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch appointments for today
      const today = new Date().toISOString().split('T')[0];
      const appointmentsRes = await fetch(
        `/api/appointments?date=${today}&limit=5`
      );

      if (!appointmentsRes.ok) throw new Error('Failed to fetch appointments');
      const appointmentsData = await appointmentsRes.json();

      // Mock stats - in production, these would come from dedicated stats endpoints
      setStats({
        totalPatients: 234,
        todayAppointments: appointmentsData.data?.length || 0,
        pendingAppointments: appointmentsData.data?.filter((a: any) => a.status === 'scheduled').length || 0,
        completedTreatments: 156,
        monthlyRevenue: 45680,
        revenueGrowth: 12.5,
      });

      setRecentAppointments(appointmentsData.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Patients',
      value: stats?.totalPatients || 0,
      icon: Users,
      color: 'bg-blue-500',
      change: '+12%',
      changeType: 'increase',
    },
    {
      title: "Today's Appointments",
      value: stats?.todayAppointments || 0,
      icon: Calendar,
      color: 'bg-green-500',
      change: `${stats?.pendingAppointments || 0} pending`,
      changeType: 'neutral',
    },
    {
      title: 'Completed Treatments',
      value: stats?.completedTreatments || 0,
      icon: Activity,
      color: 'bg-purple-500',
      change: '+8%',
      changeType: 'increase',
    },
    {
      title: 'Monthly Revenue',
      value: `$${(stats?.monthlyRevenue || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-amber-500',
      change: `+${stats?.revenueGrowth || 0}%`,
      changeType: 'increase',
    },
  ];

  const quickActions = [
    {
      title: 'New Patient',
      description: 'Register a new patient',
      icon: UserPlus,
      color: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
      action: () => router.push('/dashboard/patients/new'),
    },
    {
      title: 'Schedule Appointment',
      description: 'Book a new appointment',
      icon: CalendarPlus,
      color: 'bg-green-50 text-green-600 hover:bg-green-100',
      action: () => router.push('/dashboard/appointments/new'),
    },
    {
      title: 'New Treatment',
      description: 'Create treatment record',
      icon: FileText,
      color: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
      action: () => router.push('/dashboard/treatments/new'),
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Welcome back! Here&apos;s what&apos;s happening today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {stat.title}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p
                    className={`mt-2 text-sm ${
                      stat.changeType === 'increase'
                        ? 'text-green-600'
                        : 'text-gray-600'
                    }`}
                  >
                    {stat.change}
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={action.action}
                className={`${action.color} rounded-lg p-6 text-left transition-colors border border-gray-200 dark:border-slate-700`}
              >
                <Icon className="w-8 h-8 mb-3" />
                <h3 className="font-semibold text-lg mb-1">{action.title}</h3>
                <p className="text-sm opacity-80">{action.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Today&apos;s Appointments
            </h2>
            <button
              onClick={() => router.push('/dashboard/appointments')}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              View All
            </button>
          </div>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-slate-700">
          {recentAppointments.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No appointments scheduled for today</p>
            </div>
          ) : (
            recentAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="p-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
                onClick={() =>
                  router.push(`/dashboard/appointments/${appointment.id}`)
                }
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {appointment.patient_name}
                    </h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {new Date(appointment.appointment_time).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span>{appointment.dentist_name}</span>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      appointment.status
                    )}`}
                  >
                    {appointment.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
