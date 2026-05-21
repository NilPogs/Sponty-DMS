'use client';

import { motion } from 'framer-motion';
import {
  Calendar,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  Activity,
  AlertCircle,
} from 'lucide-react';

interface TreatmentStats {
  totalTreatments: number;
  completedTreatments: number;
  pendingTreatments: number;
  cancelledTreatments: number;
  totalRevenue: number;
  monthlyRevenue: number;
  averageCost: number;
  successRate: number;
  upcomingTreatments: number;
  overdueFollowUps: number;
}

interface TreatmentStatsWidgetProps {
  stats: TreatmentStats;
  loading?: boolean;
  className?: string;
}

interface StatCard {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  change?: number;
  changeLabel?: string;
  color: string;
  bgColor: string;
}

export function TreatmentStatsWidget({
  stats,
  loading = false,
  className = '',
}: TreatmentStatsWidgetProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const calculateChange = (current: number, total: number) => {
    if (total === 0) return 0;
    return (current / total) * 100;
  };

  const statCards: StatCard[] = [
    {
      label: 'Total Treatments',
      value: stats.totalTreatments,
      icon: Activity,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-950',
    },
    {
      label: 'Completed',
      value: stats.completedTreatments,
      icon: CheckCircle2,
      change: calculateChange(stats.completedTreatments, stats.totalTreatments),
      changeLabel: 'of total',
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-950',
    },
    {
      label: 'Pending',
      value: stats.pendingTreatments,
      icon: Clock,
      change: calculateChange(stats.pendingTreatments, stats.totalTreatments),
      changeLabel: 'of total',
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-50 dark:bg-yellow-950',
    },
    {
      label: 'Cancelled',
      value: stats.cancelledTreatments,
      icon: XCircle,
      change: calculateChange(stats.cancelledTreatments, stats.totalTreatments),
      changeLabel: 'of total',
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-950',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950',
    },
    {
      label: 'Monthly Revenue',
      value: formatCurrency(stats.monthlyRevenue),
      icon: TrendingUp,
      change: stats.totalRevenue > 0 
        ? (stats.monthlyRevenue / stats.totalRevenue) * 100 
        : 0,
      changeLabel: 'of total',
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950',
    },
    {
      label: 'Average Cost',
      value: formatCurrency(stats.averageCost),
      icon: DollarSign,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-950',
    },
    {
      label: 'Success Rate',
      value: formatPercentage(stats.successRate),
      icon: TrendingUp,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-950',
    },
    {
      label: 'Upcoming',
      value: stats.upcomingTreatments,
      icon: Calendar,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-950',
    },
    {
      label: 'Overdue Follow-ups',
      value: stats.overdueFollowUps,
      icon: AlertCircle,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-50 dark:bg-orange-950',
    },
  ];

  if (loading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 ${className}`}>
        {[...Array(10)].map((_, index) => (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 animate-pulse"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg" />
            </div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 ${className}`}>
      {statCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg dark:hover:shadow-gray-900/50 transition-shadow duration-200"
          >
            {/* Icon */}
            <div className="flex items-center justify-between mb-4">
              <div className={`${card.bgColor} p-3 rounded-lg`}>
                <Icon className={`w-5 h-5 ${card.color}`} />
              </div>
            </div>

            {/* Label */}
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              {card.label}
            </h3>

            {/* Value */}
            <p className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {card.value}
            </p>

            {/* Change Indicator */}
            {card.change !== undefined && (
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                <span className={`font-medium ${card.color}`}>
                  {formatPercentage(card.change)}
                </span>
                {card.changeLabel && (
                  <span className="ml-1">{card.changeLabel}</span>
                )}
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

// Example usage component
export function TreatmentStatsWidgetExample() {
  const mockStats: TreatmentStats = {
    totalTreatments: 1250,
    completedTreatments: 980,
    pendingTreatments: 185,
    cancelledTreatments: 85,
    totalRevenue: 485000,
    monthlyRevenue: 42500,
    averageCost: 388,
    successRate: 92.5,
    upcomingTreatments: 32,
    overdueFollowUps: 8,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Treatment Statistics
        </h2>
      </div>
      <TreatmentStatsWidget stats={mockStats} />
    </div>
  );
}
