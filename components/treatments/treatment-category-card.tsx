'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Edit2, Trash2, Folder, MoreVertical } from 'lucide-react';

interface TreatmentCategory {
  id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface TreatmentCategoryCardProps {
  category: TreatmentCategory;
  onEdit?: (category: TreatmentCategory) => void;
  onDelete?: (category: TreatmentCategory) => void;
  onClick?: (category: TreatmentCategory) => void;
  showActions?: boolean;
}

export function TreatmentCategoryCard({
  category,
  onEdit,
  onDelete,
  onClick,
  showActions = true,
}: TreatmentCategoryCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    onEdit?.(category);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    onDelete?.(category);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: 1.02 }}
      className={`
        relative bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden
        border-l-4 cursor-pointer transition-all hover:shadow-lg
        ${!category.is_active ? 'opacity-60' : ''}
      `}
      style={{ borderLeftColor: category.color }}
      onClick={() => onClick?.(category)}
    >
      {/* Header */}
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl"
              style={{ backgroundColor: category.color }}
            >
              {category.icon || <Folder />}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {category.name}
              </h3>
              {!category.is_active && (
                <span className="inline-block px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded mt-1">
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
                        Edit Category
                      </span>
                    </button>
                    <button
                      onClick={handleDelete}
                      className="flex items-center w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-t border-gray-100 dark:border-gray-700"
                    >
                      <Trash2 className="w-4 h-4 mr-3 text-red-600" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Delete Category
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Description */}
        {category.description && (
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
            {category.description}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>
            Created: {new Date(category.created_at).toLocaleDateString()}
          </span>
          <span>
            Updated: {new Date(category.updated_at).toLocaleDateString()}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
