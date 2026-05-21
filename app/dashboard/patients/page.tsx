'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import PatientList from '@/components/patients/patient-list';

export default function PatientsPage() {
  const router = useRouter();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAddPatient = () => {
    router.push('/dashboard/patients/new');
  };

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Patients
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Manage patient records, medical history, and documents
          </p>
        </div>
        <button
          onClick={handleAddPatient}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Patient
        </button>
      </div>

      {/* Patient List Component */}
      <PatientList key={refreshKey} onRefresh={handleRefresh} />
    </div>
  );
}
