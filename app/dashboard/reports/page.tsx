'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, TrendingUp, TrendingDown, DollarSign, Users, CalendarCheck, Package, FileText, Download } from 'lucide-react';

interface ReportData {
  totalRevenue: number;
  revenueChange: number;
  totalPatients: number;
  patientsChange: number;
  totalAppointments: number;
  appointmentsChange: number;
  inventoryValue: number;
  inventoryChange: number;
}

interface ChartData {
  month: string;
  revenue: number;
  appointments: number;
}

interface TreatmentStat {
  treatment: string;
  count: number;
  revenue: number;
}

export default function ReportsPage() {
  const [reportPeriod, setReportPeriod] = useState('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);

  // Mock data - would come from API
  const [reportData, setReportData] = useState<ReportData>({
    totalRevenue: 125430,
    revenueChange: 12.5,
    totalPatients: 342,
    patientsChange: 8.3,
    totalAppointments: 156,
    appointmentsChange: -3.2,
    inventoryValue: 45600,
    inventoryChange: 5.7
  });

  const [chartData] = useState<ChartData[]>([
    { month: 'Jan', revenue: 98500, appointments: 142 },
    { month: 'Feb', revenue: 105200, appointments: 138 },
    { month: 'Mar', revenue: 112300, appointments: 151 },
    { month: 'Apr', revenue: 108900, appointments: 145 },
    { month: 'May', revenue: 118700, appointments: 159 },
    { month: 'Jun', revenue: 125430, appointments: 156 }
  ]);

  const [treatmentStats] = useState<TreatmentStat[]>([
    { treatment: 'Teeth Cleaning', count: 89, revenue: 26700 },
    { treatment: 'Root Canal', count: 23, revenue: 34500 },
    { treatment: 'Dental Filling', count: 67, revenue: 20100 },
    { treatment: 'Tooth Extraction', count: 34, revenue: 17000 },
    { treatment: 'Dental Implant', count: 12, revenue: 36000 }
  ]);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => setLoading(false), 500);
  }, []);

  const handleExportReport = (format: string) => {
    console.log(`Exporting report as ${format}`);
    // Would implement actual export logic
    alert(`Exporting report as ${format}...`);
  };

  const StatCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon,
    prefix = ''
  }: { 
    title: string; 
    value: string | number; 
    change: number; 
    icon: any;
    prefix?: string;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{prefix}{value.toLocaleString()}</div>
        <div className="flex items-center text-xs text-muted-foreground mt-1">
          {change >= 0 ? (
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
          )}
          <span className={change >= 0 ? 'text-green-500' : 'text-red-500'}>
            {Math.abs(change)}%
          </span>
          <span className="ml-1">from last period</span>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Monitor clinic performance and insights</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleExportReport('PDF')}>
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={() => handleExportReport('Excel')}>
            <Download className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Report Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select value={reportPeriod} onValueChange={setReportPeriod}>
              <SelectTrigger>
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
            <Input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="Start Date"
            />
            <Input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="End Date"
            />
            <Button>Apply Filters</Button>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={reportData.totalRevenue}
          change={reportData.revenueChange}
          icon={DollarSign}
          prefix="$"
        />
        <StatCard
          title="Total Patients"
          value={reportData.totalPatients}
          change={reportData.patientsChange}
          icon={Users}
        />
        <StatCard
          title="Appointments"
          value={reportData.totalAppointments}
          change={reportData.appointmentsChange}
          icon={CalendarCheck}
        />
        <StatCard
          title="Inventory Value"
          value={reportData.inventoryValue}
          change={reportData.inventoryChange}
          icon={Package}
          prefix="$"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
            <CardDescription>Monthly revenue over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {chartData.map((data, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{data.month}</span>
                    <span className="text-muted-foreground">${data.revenue.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-primary h-full rounded-full transition-all duration-500"
                      style={{ width: `${(data.revenue / 130000) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Appointments Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Appointment Trend</CardTitle>
            <CardDescription>Monthly appointments over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {chartData.map((data, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{data.month}</span>
                    <span className="text-muted-foreground">{data.appointments} appointments</span>
                  </div>
                  <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-blue-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${(data.appointments / 160) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Treatment Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Treatment Statistics</CardTitle>
          <CardDescription>Most performed treatments and revenue generated</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Treatment</th>
                  <th className="text-right py-3 px-4">Count</th>
                  <th className="text-right py-3 px-4">Revenue</th>
                  <th className="text-right py-3 px-4">Avg. Value</th>
                </tr>
              </thead>
              <tbody>
                {treatmentStats.map((stat, index) => (
                  <tr key={index} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4 font-medium">{stat.treatment}</td>
                    <td className="py-3 px-4 text-right">{stat.count}</td>
                    <td className="py-3 px-4 text-right">${stat.revenue.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right">
                      ${Math.round(stat.revenue / stat.count).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Additional Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Patient Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">+28</div>
            <p className="text-sm text-muted-foreground mt-1">New patients this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Appointment Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">94.2%</div>
            <p className="text-sm text-muted-foreground mt-1">Show-up rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Average Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">$804</div>
            <p className="text-sm text-muted-foreground mt-1">Per patient visit</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
