'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Phone,
  DollarSign,
  Filter,
  Grid3x3,
  List,
} from 'lucide-react';

interface Appointment {
  id: string;
  patient_id: string;
  dentist_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  appointment_type: string;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  estimated_cost?: number;
  notes?: string;
  patient?: {
    first_name: string;
    last_name: string;
    phone?: string;
  };
  dentist?: {
    first_name: string;
    last_name: string;
  };
}

type ViewMode = 'month' | 'week' | 'day';

interface AppointmentCalendarProps {
  onAppointmentClick?: (appointment: Appointment) => void;
  onDateClick?: (date: Date) => void;
  dentistFilter?: string | null;
}

const statusColors = {
  scheduled: 'bg-blue-500/20 border-blue-500 text-blue-700 dark:text-blue-300',
  confirmed: 'bg-green-500/20 border-green-500 text-green-700 dark:text-green-300',
  'in-progress': 'bg-yellow-500/20 border-yellow-500 text-yellow-700 dark:text-yellow-300',
  completed: 'bg-gray-500/20 border-gray-500 text-gray-700 dark:text-gray-300',
  cancelled: 'bg-red-500/20 border-red-500 text-red-700 dark:text-red-300',
  'no-show': 'bg-orange-500/20 border-orange-500 text-orange-700 dark:text-orange-300',
};

export default function AppointmentCalendar({
  onAppointmentClick,
  onDateClick,
  dentistFilter,
}: AppointmentCalendarProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  // Fetch appointments for the current view
  useEffect(() => {
    fetchAppointments();
  }, [currentDate, viewMode, dentistFilter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      const params = new URLSearchParams({
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
      });

      if (dentistFilter) {
        params.append('dentist_id', dentistFilter);
      }

      const response = await fetch(`/api/appointments/calendar?${params}`);
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      }
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDateRange = () => {
    const start = new Date(currentDate);
    const end = new Date(currentDate);

    if (viewMode === 'month') {
      start.setDate(1);
      end.setMonth(end.getMonth() + 1);
      end.setDate(0);
    } else if (viewMode === 'week') {
      const day = start.getDay();
      start.setDate(start.getDate() - day);
      end.setDate(start.getDate() + 6);
    } else {
      // day view
      end.setDate(end.getDate());
    }

    return { startDate: start, endDate: end };
  };

  const navigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    } else {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const formatDateHeader = () => {
    const options: Intl.DateTimeFormatOptions = 
      viewMode === 'month'
        ? { month: 'long', year: 'numeric' }
        : viewMode === 'week'
        ? { month: 'short', day: 'numeric', year: 'numeric' }
        : { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };

    return currentDate.toLocaleDateString('en-US', options);
  };

  // Get appointments for a specific date
  const getAppointmentsForDate = (date: Date) => {
    return appointments.filter((apt) => {
      const aptDate = new Date(apt.appointment_date);
      return (
        aptDate.getDate() === date.getDate() &&
        aptDate.getMonth() === date.getMonth() &&
        aptDate.getFullYear() === date.getFullYear()
      );
    });
  };

  // Generate calendar grid for month view
  const generateMonthDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days: (Date | null)[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  // Generate week days
  const generateWeekDays = () => {
    const days: Date[] = [];
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + i);
      days.push(day);
    }

    return days;
  };

  // Generate time slots for week/day view
  const generateTimeSlots = () => {
    const slots: string[] = [];
    for (let hour = 8; hour <= 18; hour++) {
      slots.push(`${hour}:00`);
      slots.push(`${hour}:30`);
    }
    return slots;
  };

  const handleAppointmentClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    onAppointmentClick?.(appointment);
  };

  const handleDateClick = (date: Date) => {
    onDateClick?.(date);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('prev')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-semibold">{formatDateHeader()}</h2>
          <button
            onClick={() => navigate('next')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            onClick={goToToday}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Today
          </button>
        </div>

        {/* View Mode Selector */}
        <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          {(['month', 'week', 'day'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === mode
                  ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      {viewMode === 'month' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Day Headers */}
          <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                className="p-3 text-center text-sm font-semibold text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {generateMonthDays().map((date, index) => {
              if (!date) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-[120px] border-r border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
                  />
                );
              }

              const dayAppointments = getAppointmentsForDate(date);
              const today = isToday(date);

              return (
                <motion.div
                  key={date.toISOString()}
                  whileHover={{ scale: 1.02 }}
                  className={`min-h-[120px] border-r border-b border-gray-200 dark:border-gray-700 p-2 cursor-pointer transition-colors ${
                    today
                      ? 'bg-blue-50 dark:bg-blue-900/20'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                  onClick={() => handleDateClick(date)}
                >
                  <div
                    className={`text-sm font-medium mb-2 ${
                      today
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {date.getDate()}
                  </div>

                  <div className="space-y-1">
                    {dayAppointments.slice(0, 3).map((apt) => (
                      <motion.div
                        key={apt.id}
                        whileHover={{ scale: 1.05 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAppointmentClick(apt);
                        }}
                        className={`text-xs p-1 rounded border-l-2 ${statusColors[apt.status]} cursor-pointer`}
                      >
                        <div className="font-medium truncate">
                          {apt.start_time.slice(0, 5)} - {apt.patient?.first_name}
                        </div>
                      </motion.div>
                    ))}
                    {dayAppointments.length > 3 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 pl-1">
                        +{dayAppointments.length - 3} more
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Week/Day View */}
      {(viewMode === 'week' || viewMode === 'day') && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="flex">
            {/* Time Column */}
            <div className="w-20 flex-shrink-0 border-r border-gray-200 dark:border-gray-700">
              <div className="h-16 border-b border-gray-200 dark:border-gray-700"></div>
              {generateTimeSlots().map((time) => (
                <div
                  key={time}
                  className="h-12 border-b border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 p-2"
                >
                  {time}
                </div>
              ))}
            </div>

            {/* Days Columns */}
            <div className="flex-1 overflow-x-auto">
              <div className={`grid ${viewMode === 'week' ? 'grid-cols-7' : 'grid-cols-1'}`}>
                {(viewMode === 'week' ? generateWeekDays() : [currentDate]).map((date) => {
                  const dayAppointments = getAppointmentsForDate(date);
                  const today = isToday(date);

                  return (
                    <div key={date.toISOString()} className="min-w-[150px]">
                      {/* Day Header */}
                      <div
                        className={`h-16 border-b border-r border-gray-200 dark:border-gray-700 p-2 ${
                          today ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                        }`}
                      >
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div
                          className={`text-lg font-semibold ${
                            today
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-gray-900 dark:text-gray-100'
                          }`}
                        >
                          {date.getDate()}
                        </div>
                      </div>

                      {/* Time Slots */}
                      <div className="relative">
                        {generateTimeSlots().map((time) => (
                          <div
                            key={time}
                            className="h-12 border-b border-r border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                            onClick={() => handleDateClick(date)}
                          />
                        ))}

                        {/* Appointments */}
                        {dayAppointments.map((apt) => {
                          const startHour = parseInt(apt.start_time.split(':')[0]);
                          const startMin = parseInt(apt.start_time.split(':')[1]);
                          const endHour = parseInt(apt.end_time.split(':')[0]);
                          const endMin = parseInt(apt.end_time.split(':')[1]);

                          const topOffset = ((startHour - 8) * 2 + (startMin === 30 ? 1 : 0)) * 24;
                          const height =
                            ((endHour - startHour) * 60 + (endMin - startMin)) / 30 * 24;

                          return (
                            <motion.div
                              key={apt.id}
                              whileHover={{ scale: 1.02, zIndex: 10 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAppointmentClick(apt);
                              }}
                              className={`absolute left-1 right-1 rounded p-2 cursor-pointer ${statusColors[apt.status]} overflow-hidden`}
                              style={{ top: `${topOffset}px`, height: `${height}px` }}
                            >
                              <div className="text-xs font-semibold truncate">
                                {apt.patient?.first_name} {apt.patient?.last_name}
                              </div>
                              <div className="text-xs truncate">
                                {apt.start_time.slice(0, 5)} - {apt.end_time.slice(0, 5)}
                              </div>
                              <div className="text-xs truncate">{apt.appointment_type}</div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Appointment Details Modal */}
      <AnimatePresence>
        {selectedAppointment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedAppointment(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6"
            >
              <h3 className="text-xl font-semibold mb-4">Appointment Details</h3>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">
                    {selectedAppointment.patient?.first_name}{' '}
                    {selectedAppointment.patient?.last_name}
                  </span>
                </div>

                {selectedAppointment.patient?.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{selectedAppointment.patient.phone}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">
                    {selectedAppointment.start_time} - {selectedAppointment.end_time}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{selectedAppointment.appointment_type}</span>
                </div>

                {selectedAppointment.estimated_cost && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">${selectedAppointment.estimated_cost}</span>
                  </div>
                )}

                <div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      statusColors[selectedAppointment.status]
                    }`}
                  >
                    {selectedAppointment.status}
                  </span>
                </div>

                {selectedAppointment.notes && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedAppointment.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setSelectedAppointment(null)}
                  className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    onAppointmentClick?.(selectedAppointment);
                    setSelectedAppointment(null);
                  }}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Full Details
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
