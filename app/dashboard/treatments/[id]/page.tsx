'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Calendar, User, DollarSign, Clock, Edit2, Save, X, FileText, AlertCircle, CheckCircle, Activity } from 'lucide-react';

interface Treatment {
  id: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientPhone: string;
  treatmentType: string;
  description: string;
  status: 'planned' | 'in-progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  startDate: string;
  completionDate?: string;
  estimatedCost: number;
  actualCost?: number;
  dentist: string;
  assistant?: string;
  notes: string;
  procedures: {
    id: string;
    name: string;
    tooth?: string;
    status: 'pending' | 'completed';
    date?: string;
    cost: number;
    notes?: string;
  }[];
  appointments: {
    id: string;
    date: string;
    time: string;
    duration: number;
    status: string;
    notes?: string;
  }[];
  medicalConsiderations?: string[];
}

export default function TreatmentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const treatmentId = params.id as string;
  
  const [treatment, setTreatment] = useState<Treatment | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTreatment, setEditedTreatment] = useState<Treatment | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'procedures' | 'appointments' | 'billing'>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTreatmentDetails();
  }, [treatmentId]);

  const fetchTreatmentDetails = async () => {
    setLoading(true);
    
    // Mock data - replace with actual API call
    setTimeout(() => {
      const mockTreatment: Treatment = {
        id: treatmentId,
        patientId: 'P001',
        patientName: 'Sarah Johnson',
        patientAge: 34,
        patientPhone: '+1 (555) 123-4567',
        treatmentType: 'Root Canal Treatment',
        description: 'Root canal therapy on tooth #14 with crown placement',
        status: 'in-progress',
        priority: 'high',
        startDate: '2024-01-15',
        estimatedCost: 1500,
        actualCost: 1200,
        dentist: 'Dr. Michael Chen',
        assistant: 'Sarah Williams',
        notes: 'Patient has sensitivity to cold. Local anesthesia required. Follow-up in 2 weeks.',
        medicalConsiderations: ['Diabetes', 'Penicillin allergy'],
        procedures: [
          {
            id: 'PR001',
            name: 'Root Canal - Initial Treatment',
            tooth: '#14',
            status: 'completed',
            date: '2024-01-15',
            cost: 800,
            notes: 'Cleaning and shaping completed successfully'
          },
          {
            id: 'PR002',
            name: 'Root Canal - Filling',
            tooth: '#14',
            status: 'completed',
            date: '2024-01-22',
            cost: 400,
            notes: 'Gutta-percha filling placed'
          },
          {
            id: 'PR003',
            name: 'Crown Preparation',
            tooth: '#14',
            status: 'pending',
            cost: 500
          },
          {
            id: 'PR004',
            name: 'Crown Placement',
            tooth: '#14',
            status: 'pending',
            cost: 800
          }
        ],
        appointments: [
          {
            id: 'A001',
            date: '2024-01-15',
            time: '10:00 AM',
            duration: 90,
            status: 'completed',
            notes: 'Initial root canal procedure'
          },
          {
            id: 'A002',
            date: '2024-01-22',
            time: '02:00 PM',
            duration: 60,
            status: 'completed',
            notes: 'Root canal filling'
          },
          {
            id: 'A003',
            date: '2024-02-05',
            time: '11:00 AM',
            duration: 60,
            status: 'scheduled',
            notes: 'Crown preparation appointment'
          }
        ]
      };
      setTreatment(mockTreatment);
      setEditedTreatment(mockTreatment);
      setLoading(false);
    }, 500);
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditedTreatment({ ...treatment! });
  };

  const handleSave = async () => {
    // API call to save changes
    setTreatment(editedTreatment);
    setIsEditing(false);
    // Show success message
  };

  const handleCancel = () => {
    setEditedTreatment({ ...treatment! });
    setIsEditing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'in-progress': return 'bg-blue-500';
      case 'planned': return 'bg-yellow-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!treatment) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Treatment not found</p>
      </div>
    );
  }

  const currentTreatment = isEditing ? editedTreatment! : treatment;
  const completedProcedures = treatment.procedures.filter(p => p.status === 'completed').length;
  const totalProcedures = treatment.procedures.length;
  const progressPercentage = (completedProcedures / totalProcedures) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => router.back()}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              ← Back
            </button>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Treatment Details
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">Treatment ID: {treatment.id}</p>
        </div>
        <div className="flex gap-2">
          {!isEditing ? (
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Edit2 size={20} />
              Edit Treatment
            </button>
          ) : (
            <>
              <button
                onClick={handleCancel}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                <X size={20} />
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Save size={20} />
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>

      {/* Status and Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
            <Activity size={20} className="text-blue-600" />
          </div>
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${getStatusColor(treatment.status)}`}></span>
            <span className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
              {treatment.status.replace('-', ' ')}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Priority</span>
            <AlertCircle size={20} className="text-orange-600" />
          </div>
          <div className={`inline-flex px-3 py-1 rounded-full border text-sm font-semibold capitalize ${getPriorityColor(treatment.priority)}`}>
            {treatment.priority}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Progress</span>
            <CheckCircle size={20} className="text-green-600" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {completedProcedures}/{totalProcedures}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {progressPercentage.toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Cost</span>
            <DollarSign size={20} className="text-green-600" />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              ${treatment.actualCost || treatment.estimatedCost}
            </p>
            {treatment.actualCost && treatment.actualCost !== treatment.estimatedCost && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Est: ${treatment.estimatedCost}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {['overview', 'procedures', 'appointments', 'billing'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Patient Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <User size={20} />
                Patient Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">Patient Name</label>
                  <p className="text-gray-900 dark:text-white font-medium">
                    <a href={`/dashboard/patients/${treatment.patientId}`} className="text-blue-600 hover:underline">
                      {treatment.patientName}
                    </a>
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">Age</label>
                  <p className="text-gray-900 dark:text-white">{treatment.patientAge} years</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">Phone</label>
                  <p className="text-gray-900 dark:text-white">{treatment.patientPhone}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">Patient ID</label>
                  <p className="text-gray-900 dark:text-white">{treatment.patientId}</p>
                </div>
              </div>
            </div>

            {/* Medical Considerations */}
            {treatment.medicalConsiderations && treatment.medicalConsiderations.length > 0 && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-900 dark:text-yellow-200 mb-2 flex items-center gap-2">
                  <AlertCircle size={18} />
                  Medical Considerations
                </h4>
                <ul className="list-disc list-inside space-y-1 text-yellow-800 dark:text-yellow-300">
                  {treatment.medicalConsiderations.map((consideration, index) => (
                    <li key={index}>{consideration}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Treatment Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileText size={20} />
                Treatment Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">Treatment Type</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={currentTreatment.treatmentType}
                      onChange={(e) => setEditedTreatment({ ...currentTreatment, treatmentType: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  ) : (
                    <p className="text-gray-900 dark:text-white font-medium">{treatment.treatmentType}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">Description</label>
                  {isEditing ? (
                    <textarea
                      value={currentTreatment.description}
                      onChange={(e) => setEditedTreatment({ ...currentTreatment, description: e.target.value })}
                      rows={3}
                      className="w-full mt-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  ) : (
                    <p className="text-gray-900 dark:text-white">{treatment.description}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-600 dark:text-gray-400">Start Date</label>
                    <p className="text-gray-900 dark:text-white">{treatment.startDate}</p>
                  </div>
                  {treatment.completionDate && (
                    <div>
                      <label className="text-sm text-gray-600 dark:text-gray-400">Completion Date</label>
                      <p className="text-gray-900 dark:text-white">{treatment.completionDate}</p>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-600 dark:text-gray-400">Dentist</label>
                    <p className="text-gray-900 dark:text-white">{treatment.dentist}</p>
                  </div>
                  {treatment.assistant && (
                    <div>
                      <label className="text-sm text-gray-600 dark:text-gray-400">Assistant</label>
                      <p className="text-gray-900 dark:text-white">{treatment.assistant}</p>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">Notes</label>
                  {isEditing ? (
                    <textarea
                      value={currentTreatment.notes}
                      onChange={(e) => setEditedTreatment({ ...currentTreatment, notes: e.target.value })}
                      rows={3}
                      className="w-full mt-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  ) : (
                    <p className="text-gray-900 dark:text-white">{treatment.notes}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'procedures' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Treatment Procedures
            </h3>
            {treatment.procedures.map((procedure, index) => (
              <div
                key={procedure.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-semibold text-gray-900 dark:text-white">
                        {index + 1}. {procedure.name}
                      </span>
                      {procedure.tooth && (
                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded">
                          Tooth {procedure.tooth}
                        </span>
                      )}
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        procedure.status === 'completed'
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                      }`}>
                        {procedure.status === 'completed' ? '✓ Completed' : '○ Pending'}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm">
                      {procedure.date && (
                        <p className="text-gray-600 dark:text-gray-400">
                          <Calendar size={14} className="inline mr-1" />
                          Date: {procedure.date}
                        </p>
                      )}
                      <p className="text-gray-600 dark:text-gray-400">
                        <DollarSign size={14} className="inline mr-1" />
                        Cost: ${procedure.cost}
                      </p>
                      {procedure.notes && (
                        <p className="text-gray-600 dark:text-gray-400 mt-2">
                          Note: {procedure.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Related Appointments
            </h3>
            {treatment.appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-semibold text-gray-900 dark:text-white">
                        {appointment.date} at {appointment.time}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        appointment.status === 'completed'
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : appointment.status === 'scheduled'
                          ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                      }`}>
                        {appointment.status}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                      <p>
                        <Clock size={14} className="inline mr-1" />
                        Duration: {appointment.duration} minutes
                      </p>
                      {appointment.notes && (
                        <p className="mt-2">Note: {appointment.notes}</p>
                      )}
                    </div>
                  </div>
                  <a
                    href={`/dashboard/appointments/${appointment.id}`}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View Details →
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'billing' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Billing Information
            </h3>
            
            {/* Cost Summary */}
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Cost Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Estimated Cost:</span>
                  <span className="font-medium text-gray-900 dark:text-white">${treatment.estimatedCost}</span>
                </div>
                {treatment.actualCost && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Actual Cost:</span>
                    <span className="font-medium text-gray-900 dark:text-white">${treatment.actualCost}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-600">
                  <span className="text-gray-600 dark:text-gray-400">Cost Difference:</span>
                  <span className={`font-semibold ${
                    (treatment.actualCost || treatment.estimatedCost) < treatment.estimatedCost
                      ? 'text-green-600'
                      : (treatment.actualCost || treatment.estimatedCost) > treatment.estimatedCost
                      ? 'text-red-600'
                      : 'text-gray-900 dark:text-white'
                  }`}>
                    {(treatment.actualCost || treatment.estimatedCost) === treatment.estimatedCost
                      ? 'On Budget'
                      : `$${Math.abs((treatment.actualCost || treatment.estimatedCost) - treatment.estimatedCost)} ${
                          (treatment.actualCost || treatment.estimatedCost) < treatment.estimatedCost ? 'Under' : 'Over'
                        } Budget`
                    }
                  </span>
                </div>
              </div>
            </div>

            {/* Procedure-wise Billing */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Procedure-wise Costs</h4>
              <div className="space-y-2">
                {treatment.procedures.map((procedure, index) => (
                  <div key={procedure.id} className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700 dark:text-gray-300">{index + 1}. {procedure.name}</span>
                      {procedure.status === 'completed' && (
                        <CheckCircle size={16} className="text-green-600" />
                      )}
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">${procedure.cost}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center py-2 pt-4 font-semibold text-gray-900 dark:text-white">
                  <span>Total:</span>
                  <span>${treatment.procedures.reduce((sum, p) => sum + p.cost, 0)}</span>
                </div>
              </div>
            </div>

            {/* Payment Status */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">Payment Information</h4>
              <p className="text-blue-800 dark:text-blue-300 text-sm">
                For detailed billing and payment information, please visit the{' '}
                <a href="/dashboard/billing" className="underline font-medium">
                  Billing page
                </a>
                .
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
