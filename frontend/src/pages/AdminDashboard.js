import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, Eye, MapPin, TrendingUp, Calendar, Filter, Download, AlertCircle, CheckCircle, Clock, Activity, DollarSign, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('overview');

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8000/api/analytics/dashboard?range=${dateRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      } else {
        toast.error('Failed to load analytics data');
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Error loading analytics');
    } finally {
      setLoading(false);
    }
  };

  const exportData = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/analytics/export?range=${dateRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `eye-screening-analytics-${dateRange}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        toast.success('Analytics data exported successfully!');
      } else {
        toast.error('Failed to export data');
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error('Error exporting data');
    }
  };

  // Mock data for demonstration
  const mockAnalytics = {
    overview: {
      totalScreenings: 15420,
      visionTests: 8934,
      colorTests: 6486,
      totalReferrals: 3420,
      completedReferrals: 2156,
      completionRate: 63.1,
      totalClinics: 156,
      verifiedClinics: 89
    },
    monthlyStats: [
      { month: 'Jan', screenings: 1200, referrals: 280, completion: 65 },
      { month: 'Feb', screenings: 1450, referrals: 320, completion: 68 },
      { month: 'Mar', screenings: 1680, referrals: 380, completion: 71 },
      { month: 'Apr', screenings: 1890, referrals: 420, completion: 74 },
      { month: 'May', screenings: 2100, referrals: 460, completion: 76 },
      { month: 'Jun', screenings: 2340, referrals: 520, completion: 78 }
    ],
    severityDistribution: [
      { name: 'Normal', value: 45, color: '#10b981' },
      { name: 'Mild', value: 25, color: '#f59e0b' },
      { name: 'Moderate', value: 20, color: '#f97316' },
      { name: 'Severe', value: 10, color: '#ef4444' }
    ],
    geographicDistribution: [
      { region: 'Nairobi', screenings: 5234, referrals: 1234 },
      { region: 'Mombasa', screenings: 3456, referrals: 890 },
      { region: 'Kisumu', screenings: 2345, referrals: 567 },
      { region: 'Nakuru', screenings: 1890, referrals: 432 },
      { region: 'Eldoret', screenings: 1567, referrals: 298 },
      { region: 'Other', screenings: 928, referrals: 99 }
    ],
    clinicPerformance: [
      { name: 'Nairobi Eye Hospital', referrals: 456, completion: 89, rating: 4.5 },
      { name: 'Kenyatta National Hospital', referrals: 389, completion: 76, rating: 4.2 },
      { name: 'Mombasa Eye Care Centre', referrals: 234, completion: 82, rating: 4.0 },
      { name: 'Kisumu Eye Clinic', referrals: 198, completion: 71, rating: 3.8 },
      { name: 'Nakuru Vision Center', referrals: 167, completion: 68, rating: 3.9 }
    ],
    userDemographics: {
      ageGroups: [
        { range: '0-18', count: 2345, percentage: 15.2 },
        { range: '19-35', count: 6789, percentage: 44.0 },
        { range: '36-50', count: 4123, percentage: 26.7 },
        { range: '51+', count: 2163, percentage: 14.1 }
      ],
      gender: {
        male: 7890,
        female: 7530
      }
    }
  };

  const data = analytics || mockAnalytics;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">Eye Screening Platform Analytics</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 mt-4 md:mt-0">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="input-field"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          
          <button
            onClick={exportData}
            className="flex items-center space-x-2 btn-secondary"
          >
            <Download className="h-4 w-4" />
            <span>Export Data</span>
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Screenings</p>
              <p className="text-2xl font-bold text-gray-900">{data.overview.totalScreenings.toLocaleString()}</p>
              <p className="text-xs text-success-600 mt-1">+12.5% from last period</p>
            </div>
            <Eye className="h-8 w-8 text-primary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Referrals Issued</p>
              <p className="text-2xl font-bold text-gray-900">{data.overview.totalReferrals.toLocaleString()}</p>
              <p className="text-xs text-success-600 mt-1">+8.3% from last period</p>
            </div>
            <MapPin className="h-8 w-8 text-secondary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completion Rate</p>
              <p className="text-2xl font-bold text-gray-900">{data.overview.completionRate}%</p>
              <p className="text-xs text-success-600 mt-1">+2.1% from last period</p>
            </div>
            <TrendingUp className="h-8 w-8 text-success-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Clinics</p>
              <p className="text-2xl font-bold text-gray-900">{data.overview.verifiedClinics}</p>
              <p className="text-xs text-success-600 mt-1">+5 new clinics</p>
            </div>
            <Star className="h-8 w-8 text-warning-600" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Monthly Trends */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.monthlyStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="screenings" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="referrals" stroke="#8b5cf6" strokeWidth={2} />
              <Line type="monotone" dataKey="completion" stroke="#10b981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Severity Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Severity Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.severityDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.severityDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Geographic Distribution */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Geographic Distribution</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data.geographicDistribution}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="region" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="screenings" fill="#3b82f6" />
            <Bar dataKey="referrals" fill="#8b5cf6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Clinic Performance */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Clinic Performance</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Clinic Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Referrals
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Completion Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.clinicPerformance.map((clinic, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {clinic.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {clinic.referrals}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <span>{clinic.completion}%</span>
                      <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-success-600 h-2 rounded-full"
                          style={{ width: `${clinic.completion}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="ml-1">{clinic.rating}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-success-100 text-success-800">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Demographics */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Age Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.userDemographics.ageGroups}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Gender Distribution</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Male</span>
              <div className="flex items-center space-x-2">
                <div className="w-32 bg-gray-200 rounded-full h-4">
                  <div
                    className="bg-primary-600 h-4 rounded-full"
                    style={{ width: `${(data.userDemographics.gender.male / (data.userDemographics.gender.male + data.userDemographics.gender.female)) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{data.userDemographics.gender.male.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Female</span>
              <div className="flex items-center space-x-2">
                <div className="w-32 bg-gray-200 rounded-full h-4">
                  <div
                    className="bg-secondary-600 h-4 rounded-full"
                    style={{ width: `${(data.userDemographics.gender.female / (data.userDemographics.gender.male + data.userDemographics.gender.female)) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{data.userDemographics.gender.female.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-4">
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="bg-success-100 rounded-full p-2">
              <CheckCircle className="h-4 w-4 text-success-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">New clinic verified in Nakuru</p>
              <p className="text-xs text-gray-500">2 hours ago</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="bg-warning-100 rounded-full p-2">
              <AlertCircle className="h-4 w-4 text-warning-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">High referral completion rate this week</p>
              <p className="text-xs text-gray-500">5 hours ago</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="bg-primary-100 rounded-full p-2">
              <Activity className="h-4 w-4 text-primary-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Screening milestone: 15,000 tests completed</p>
              <p className="text-xs text-gray-500">1 day ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
