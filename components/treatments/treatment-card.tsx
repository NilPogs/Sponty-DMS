'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  User,
  FileText,
  Clock,
  DollarSign,
  Stethoscope,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Edit,
  Trash2,
} from 'lucide-react';

interface Treatment {
  id: string;
  patient_id: string;
  patient_name?: string;
  procedure_id: string;
  procedure_name?: string;
  dentist_id: string;
  dentist_name?: string;
  appointment_id?: string;
  tooth_number?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  treatment_date: string;
  duration_minutes?: number;
  cost: number;
  notes?: string;
  created_at: string;
}

interface TreatmentCardProps {
  treatment: Treatment;
  onClick?: (treatment: Treatment) => void;
  onEdit?: (treatment: Treatment) => void;
  onDelete?: (treatment: Treatment) => void;
}

const statusConfig = {
  scheduled: {
    label: 'Scheduled',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    icon: Calendar,
  },
  in_progress: {
    label: 'In Progress',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    icon: AlertCircle,
  },
  completed: {
    label: 'Completed',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelled',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    icon: AlertCircle,
  },
};

export default function TreatmentCard({
  treatment,
  onClick,
  onEdit,
  onDelete,
}: TreatmentCardProps) {
  const [showMenu, setShowMenu] = React.useState(false);
  const statusInfo = statusConfig[treatment.status];
  const StatusIcon = statusInfo.icon;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick(treatment);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    if (onEdit) {
      onEdit(treatment);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    if (onDelete) {
      onDelete(treatment);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all p-6 border border-gray-200 dark:border-gray-700 ${
        onClick ? 'cursor-pointer' : ''
      }`}
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Stethoscope className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {treatment.procedure_name || 'Unknown Procedure'}
            </h3>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}
          >
            <StatusIcon className="w-3 h-3" />
            {statusInfo.label}
          </span>
        </div>

        {/* Actions Menu */}
        {(onEdit || onDelete) && (
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <MoreVertical className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-8 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                {onEdit && (
                  <button
                    onClick={handleEdit}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={handleDelete}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Patient & Dentist Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <User className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600 dark:text-gray-400">Patient:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {treatment.patient_name || 'Unknown'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <User className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600 dark:text-gray-400">Dentist:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {treatment.dentist_name || 'Unknown'}
          </span>
        </div>
      </div>

      {/* Treatment Details */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">Date</span>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {formatDate(treatment.treatment_date)}
            </span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">Duration</span>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {formatDuration(treatment.duration_minutes)}
            </span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">Cost</span>
          <div className="flex items-center gap-1">
            <DollarSign className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {formatCurrency(treatment.cost)}
            </span>
          </div>
        </div>

        {treatment.tooth_number && (
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">Tooth #</span>
            <div className="flex items-center gap-1">
              <Stethoscope className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {treatment.tooth_number}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Notes */}
      {treatment.notes && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-start gap-2">
            <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <span className="text-xs text-gray-500 dark:text-gray-400">Notes:</span>
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 line-clamp-2">
                {treatment.notes}
              </p>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
