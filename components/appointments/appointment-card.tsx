'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  User, 
  Stethoscope, 
  Phone,
  Mail,
  MapPin,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreVertical
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Appointment {
  id: string;
  patient_id: string;
  dentist_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  appointment_type: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  reason: string;
  notes?: string;
  patient?: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
  };
  dentist?: {
    first_name: string;
    last_name: string;
    specialization?: string;
  };
}

interface AppointmentCardProps {
  appointment: Appointment;
  onEdit?: (id: string) => void;
  onCancel?: (id: string) => void;
  onStatusChange?: (id: string, status: string) => void;
  showActions?: boolean;
  compact?: boolean;
}

const statusConfig = {
  scheduled: { 
    color: 'bg-blue-100 text-blue-700 border-blue-200', 
    icon: Calendar,
    label: 'Scheduled'
  },
  confirmed: { 
    color: 'bg-green-100 text-green-700 border-green-200', 
    icon: CheckCircle,
    label: 'Confirmed'
  },
  completed: { 
    color: 'bg-purple-100 text-purple-700 border-purple-200', 
    icon: CheckCircle,
    label: 'Completed'
  },
  cancelled: { 
    color: 'bg-red-100 text-red-700 border-red-200', 
    icon: XCircle,
    label: 'Cancelled'
  },
  no_show: { 
    color: 'bg-orange-100 text-orange-700 border-orange-200', 
    icon: AlertCircle,
    label: 'No Show'
  }
};

export default function AppointmentCard({
  appointment,
  onEdit,
  onCancel,
  onStatusChange,
  showActions = true,
  compact = false
}: AppointmentCardProps) {
  const router = useRouter();
  const [showMenu, setShowMenu] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const statusInfo = statusConfig[appointment.status];
  const StatusIcon = statusInfo.icon;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getDuration = () => {
    const start = new Date(`2000-01-01T${appointment.start_time}`);
    const end = new Date(`2000-01-01T${appointment.end_time}`);
    const diff = (end.getTime() - start.getTime()) / (1000 * 60);
    return `${diff} min`;
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.action-button')) {
      return;
    }
    router.push(`/dashboard/appointments/${appointment.id}`);
  };

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer"
        onClick={handleCardClick}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <div className={`w-2 h-12 rounded-full ${statusInfo.color.split(' ')[0]}`} />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 dark:text-white truncate">
                {appointment.patient?.first_name} {appointment.patient?.last_name}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                {formatTime(appointment.start_time)} - {appointment.appointment_type}
              </p>
            </div>
          </div>
          <span className={`px-2 py-1 text-xs rounded-full border ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer"
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-full ${statusInfo.color.split(' ')[0]} flex items-center justify-center`}>
            <StatusIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {appointment.patient?.first_name} {appointment.patient?.last_name}
            </h3>
            <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>
        </div>

        {showActions && (
          <div className="relative action-button" ref={menuRef}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <MoreVertical className="w-5 h-5 text-gray-500" />
            </button>

            {showMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10"
              >
                <div className="py-1">
                  {onEdit && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(appointment.id);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit Appointment</span>
                    </button>
                  )}
                  {onStatusChange && appointment.status === 'scheduled' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStatusChange(appointment.id, 'confirmed');
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-green-600 dark:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Confirm</span>
                    </button>
                  )}
                  {onCancel && appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCancel(appointment.id);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Appointment Details */}
      <div className="space-y-3">
        <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
          <Calendar className="w-4 h-4" />
          <span className="text-sm">{formatDate(appointment.appointment_date)}</span>
        </div>

        <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
          <Clock className="w-4 h-4" />
          <span className="text-sm">
            {formatTime(appointment.start_time)} - {formatTime(appointment.end_time)} ({getDuration()})
          </span>
        </div>

        {appointment.dentist && (
          <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
            <Stethoscope className="w-4 h-4" />
            <span className="text-sm">
              Dr. {appointment.dentist.first_name} {appointment.dentist.last_name}
              {appointment.dentist.specialization && (
                <span className="text-gray-500 dark:text-gray-500"> • {appointment.dentist.specialization}</span>
              )}
            </span>
          </div>
        )}

        <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
          <User className="w-4 h-4" />
          <span className="text-sm font-medium">{appointment.appointment_type}</span>
        </div>
      </div>

      {/* Patient Contact Info */}
      {appointment.patient && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
          {appointment.patient.phone && (
            <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
              <Phone className="w-4 h-4" />
              <span className="text-sm">{appointment.patient.phone}</span>
            </div>
          )}
          {appointment.patient.email && (
            <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
              <Mail className="w-4 h-4" />
              <span className="text-sm truncate">{appointment.patient.email}</span>
            </div>
          )}
        </div>
      )}

      {/* Reason/Notes */}
      {appointment.reason && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reason:</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">{appointment.reason}</p>
        </div>
      )}

      {appointment.notes && (
        <div className="mt-3">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes:</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">{appointment.notes}</p>
        </div>
      )}
    </motion.div>
  );
}
