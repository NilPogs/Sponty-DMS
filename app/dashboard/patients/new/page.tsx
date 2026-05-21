'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import PatientForm from '@/components/patients/patient-form';
import type { PatientFormData } from '@/lib/validations/patient';

export default function NewPatientPage() {
  const router = useRouter();

  const handleSubmit = async (data: PatientFormData) => {
    try {
      const response = await fetch('/api/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create patient');
      }

      const patient = await response.json();
      
      // Redirect to the newly created patient's detail page
      router.push(`/dashboard/patients/${patient.id}`);
    } catch (error) {
      throw error; // Let the form component handle the error display
    }
  };

  const handleCancel = () => {
    router.push('/dashboard/patients');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/dashboard/patients')}
          className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Add New Patient
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Enter patient information to create a new record
          </p>
        </div>
      </div>

      {/* Patient Form */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <PatientForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}
