'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  FileText,
  AlertCircle,
  Save,
  X,
  ChevronDown,
  Search,
  Check
} from 'lucide-react';

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
}

interface Dentist {
  id: string;
  full_name: string;
  email: string;
  specialization: string;
}

interface AppointmentConflict {
  id: string;
  patient_name: string;
  scheduled_at: string;
}

export default function NewAppointmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [dentists, setDentists] = useState<Dentist[]>([]);
  const [conflicts, setConflicts] = useState<AppointmentConflict[]>([]);
  const [searchPatient, setSearchPatient] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    patient_id: '',
    dentist_id: '',
    scheduled_at: '',
    duration_minutes: 30,
    appointment_type: 'checkup',
    status: 'scheduled',
    reason: '',
    notes: '',
    reminder_sent: false
  });

  // Fetch patients and dentists on mount
  useEffect(() => {
    fetchPatients();
    fetchDentists();
  }, []);

  // Check for conflicts when date/dentist changes
  useEffect(() => {
    if (formData.scheduled_at && formData.dentist_id) {
      checkConflicts();
    }
  }, [formData.scheduled_at, formData.dentist_id, formData.duration_minutes]);

  const fetchPatients = async () => {
    try {
      const response = await fetch('/api/patients');
      if (response.ok) {
        const data = await response.json();
        setPatients(data);
      }
    } catch (err) {
      console.error('Error fetching patients:', err);
    }
  };

  const fetchDentists = async () => {
    try {
      const response = await fetch('/api/users?role=dentist');
      if (response.ok) {
        const data = await response.json();
        setDentists(data);
      }
    } catch (err) {
      console.error('Error fetching dentists:', err);
    }
  };

  const checkConflicts = async () => {
    try {
      const endTime = new Date(formData.scheduled_at);
      endTime.setMinutes(endTime.getMinutes() + formData.duration_minutes);

      const response = await fetch(
        `/api/appointments/calendar?dentist_id=${formData.dentist_id}&start=${formData.scheduled_at}&end=${endTime.toISOString()}`
      );
      
      if (response.ok) {
        const data = await response.json();
        setConflicts(data);
      }
    } catch (err) {
      console.error('Error checking conflicts:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation
    if (!formData.patient_id) {
      setError('Please select a patient');
      setLoading(false);
      return;
    }

    if (!formData.dentist_id) {
      setError('Please select a dentist');
      setLoading(false);
      return;
    }

    if (!formData.scheduled_at) {
      setError('Please select appointment date and time');
      setLoading(false);
      return;
    }

    if (conflicts.length > 0) {
      setError('There are conflicting appointments. Please choose a different time.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const newAppointment = await response.json();
        setSuccess('Appointment created successfully!');
        setTimeout(() => {
          router.push(`/dashboard/appointments/${newAppointment.id}`);
        }, 1500);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to create appointment');
      }
    } catch (err) {
      setError('An error occurred while creating the appointment');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const filteredPatients = patients.filter(patient =>
    `${patient.first_name} ${patient.last_name} ${patient.email} ${patient.phone}`
      .toLowerCase()
      .includes(searchPatient.toLowerCase())
  );

  const selectedPatient = patients.find(p => p.id === formData.patient_id);

  const appointmentTypes = [
    { value: 'checkup', label: 'Regular Checkup' },
    { value: 'cleaning', label: 'Teeth Cleaning' },
    { value: 'filling', label: 'Filling' },
    { value: 'root_canal', label: 'Root Canal' },
    { value: 'extraction', label: 'Tooth Extraction' },
    { value: 'crown', label: 'Crown/Bridge' },
    { value: 'orthodontics', label: 'Orthodontics' },
    { value: 'whitening', label: 'Teeth Whitening' },
    { value: 'emergency', label: 'Emergency' },
    { value: 'consultation', label: 'Consultation' },
    { value: 'followup', label: 'Follow-up' }
  ];

  const durations = [
    { value: 15, label: '15 minutes' },
    { value: 30, label: '30 minutes' },
    { value: 45, label: '45 minutes' },
    { value: 60, label: '1 hour' },
    { value: 90, label: '1.5 hours' },
    { value: 120, label: '2 hours' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                New Appointment
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Schedule a new appointment for a patient
              </p>
            </div>
            <button
              onClick={() => router.back()}
              className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </motion.div>

        {/* Success/Error Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3"
          >
            <Check className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
            <p className="text-green-800 dark:text-green-200">{success}</p>
          </motion.div>
        )}

        {/* Conflicts Warning */}
        {conflicts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                  Scheduling Conflict Detected
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-2">
                  The selected time slot conflicts with existing appointments:
                </p>
                <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                  {conflicts.map(conflict => (
                    <li key={conflict.id}>
                      • {conflict.patient_name} at{' '}
                      {new Date(conflict.scheduled_at).toLocaleString()}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-6"
        >
          {/* Patient Selection */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <User className="w-4 h-4" />
              Patient *
            </label>
            <div className="relative">
              <div
                onClick={() => setShowPatientDropdown(!showPatientDropdown)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 cursor-pointer flex items-center justify-between"
              >
                <span className="text-gray-900 dark:text-white">
                  {selectedPatient
                    ? `${selectedPatient.first_name} ${selectedPatient.last_name}`
                    : 'Select a patient'}
                </span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </div>

              {showPatientDropdown && (
                <div className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg">
                  <div className="p-2 border-b border-gray-200 dark:border-gray-600">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search patients..."
                        value={searchPatient}
                        onChange={(e) => setSearchPatient(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {filteredPatients.map(patient => (
                      <div
                        key={patient.id}
                        onClick={() => {
                          setFormData(prev => ({ ...prev, patient_id: patient.id }));
                          setShowPatientDropdown(false);
                          setSearchPatient('');
                        }}
                        className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-0"
                      >
                        <p className="font-medium text-gray-900 dark:text-white">
                          {patient.first_name} {patient.last_name}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {patient.email} • {patient.phone}
                        </p>
                      </div>
                    ))}
                    {filteredPatients.length === 0 && (
                      <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        No patients found
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dentist Selection */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Stethoscope className="w-4 h-4" />
              Dentist *
            </label>
            <select
              name="dentist_id"
              value={formData.dentist_id}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a dentist</option>
              {dentists.map(dentist => (
                <option key={dentist.id} value={dentist.id}>
                  {dentist.full_name} - {dentist.specialization}
                </option>
              ))}
            </select>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Calendar className="w-4 h-4" />
                Appointment Date & Time *
              </label>
              <input
                type="datetime-local"
                name="scheduled_at"
                value={formData.scheduled_at}
                onChange={handleInputChange}
                required
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Clock className="w-4 h-4" />
                Duration *
              </label>
              <select
                name="duration_minutes"
                value={formData.duration_minutes}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                {durations.map(duration => (
                  <option key={duration.value} value={duration.value}>
                    {duration.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Appointment Type */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <FileText className="w-4 h-4" />
              Appointment Type *
            </label>
            <select
              name="appointment_type"
              value={formData.appointment_type}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              {appointmentTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Reason for Visit
            </label>
            <input
              type="text"
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              placeholder="e.g., Tooth pain, routine checkup"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Additional Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={4}
              placeholder="Any special instructions or information..."
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="submit"
              disabled={loading || conflicts.length > 0}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Creating...' : 'Create Appointment'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
