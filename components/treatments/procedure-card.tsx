'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Edit2, Trash2, Clock, DollarSign, Syringe, MoreVertical } from 'lucide-react';

interface Procedure {
  id: string;
  category_id: string;
  code: string;
  name: string;
  description: string | null;
  default_cost: number;
  default_duration: number;
  requires_anesthesia: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  category?: {
    name: string;
    color: string;
  };
}

interface ProcedureCardProps {
  procedure: Procedure;
  onEdit?: (procedure: Procedure) => void;
  onDelete?: (procedure: Procedure) => void;
  onClick?: (procedure: Procedure) => void;
  showActions?: boolean;
}

export function ProcedureCard({
  procedure,
  onEdit,
  onDelete,
  onClick,
  showActions = true,
}: ProcedureCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    onEdit?.(procedure);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    onDelete?.(procedure);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: 1.02 }}
      className={`
        relative bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden
        cursor-pointer transition-all hover:shadow-lg border border-gray-200 dark:border-gray-700
        ${!procedure.is_active ? 'opacity-60' : ''}
      `}
      onClick={() => onClick?.(procedure)}
    >
      {/* Header with Category Badge */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            {procedure.category && (
              <span
                className="inline-block px-2 py-1 text-xs font-medium text-white rounded mb-2"
                style={{ backgroundColor: procedure.category.color }}
              >
                {procedure.category.name}
              </span>
            )}
            <div className="flex items-center space-x-2">
              <span className="inline-block px-2 py-1 text-xs font-mono bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
                {procedure.code}
              </span>
              {!procedure.is_active && (
                <span className="inline-block px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded">
                  Inactive
                </span>
              )}
            </div>
          </div>

          {/* Actions Menu */}
          {showActions && (
            <div className="relative">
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
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(false);
                    }}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
                    <button
                      onClick={handleEdit}
                      className="flex items-center w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Edit2 className="w-4 h-4 mr-3 text-blue-600" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Edit Procedure
                      </span>
                    </button>
                    <button
                      onClick={handleDelete}
                      className="flex items-center w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-t border-gray-100 dark:border-gray-700"
                    >
                      <Trash2 className="w-4 h-4 mr-3 text-red-600" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Delete Procedure
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Procedure Name */}
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {procedure.name}
        </h3>

        {/* Description */}
        {procedure.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
            {procedure.description}
          </p>
        )}

        {/* Procedure Details */}
        <div className="flex flex-wrap gap-4">
          {/* Cost */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Cost</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                {formatCurrency(procedure.default_cost)}
              </p>
            </div>
          </div>

          {/* Duration */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Duration</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                {formatDuration(procedure.default_duration)}
              </p>
            </div>
          </div>

          {/* Anesthesia */}
          {procedure.requires_anesthesia && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Syringe className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Anesthesia</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Required
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>
            Created: {new Date(procedure.created_at).toLocaleDateString()}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
