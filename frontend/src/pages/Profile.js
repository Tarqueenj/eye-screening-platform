import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Calendar, MapPin, Settings, Bell, Shield, Download, Eye, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [screenings, setScreenings] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      // Fetch user profile
      const userResponse = await fetch('http://localhost:8000/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (userResponse.ok) {
        const userData = await userResponse.json();
        setUser(userData);
        setFormData({
          name: userData.name,
          phone: userData.phone,
          age: userData.age,
          gender: userData.gender
        });
      }

      // Fetch user screenings
      const screeningsResponse = await fetch('http://localhost:8000/api/screenings/user/user_id_here', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (screeningsResponse.ok) {
        const screeningsData = await screeningsResponse.json();
        setScreenings(screeningsData.screenings);
      }

      // Fetch user referrals
      const referralsResponse = await fetch('http://localhost:8000/api/referrals/user/user_id_here', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (referralsResponse.ok) {
        const referralsData = await referralsResponse.json();
        setReferrals(referralsData.referrals);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(updatedUser);
        setEditMode(false);
        toast.success('Profile updated successfully!');
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Error updating profile');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'severe': return 'danger';
      case 'moderate': return 'warning';
      case 'mild': return 'warning';
      default: return 'success';
    }
  };

  const getReferralStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'accepted': return 'primary';
      case 'issued': return 'warning';
      case 'cancelled': return 'danger';
      default: return 'gray';
    }
  };

  const getHealthStatus = () => {
    if (screenings.length === 0) return { status: 'no_data', message: 'No screenings yet', color: 'gray' };
    
    const latestScreening = screenings[0];
    return {
      status: latestScreening.severity,
      message: `Last test: ${latestScreening.severity}`,
      color: getSeverityColor(latestScreening.severity)
    };
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  const healthStatus = getHealthStatus();

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-600">Manage your account and track your eye health journey</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'screenings', 'referrals', 'settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="card space-y-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="h-10 w-10 text-primary-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{user?.name}</h2>
                <p className="text-gray-600">{user?.email}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Member since {formatDate(user?.created_at)}
                  </span>
                </div>
                {user?.phone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{user.phone}</span>
                  </div>
                )}
                {user?.age && (
                  <div className="flex items-center space-x-3">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{user.age} years old</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => setEditMode(true)}
                className="w-full btn-secondary"
              >
                Edit Profile
              </button>
            </div>
          </div>

          {/* Health Summary */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Eye Health Summary</h3>
              
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <div className={`inline-block bg-${healthStatus.color}-100 rounded-lg p-4 mb-2`}>
                    <Eye className={`h-8 w-8 text-${healthStatus.color}-600`} />
                  </div>
                  <p className="text-sm text-gray-600">Current Status</p>
                  <p className={`font-medium text-${healthStatus.color}-600`}>
                    {healthStatus.message}
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="inline-block bg-primary-100 rounded-lg p-4 mb-2">
                    <Calendar className="h-8 w-8 text-primary-600" />
                  </div>
                  <p className="text-sm text-gray-600">Total Screenings</p>
                  <p className="font-medium text-primary-600">{screenings.length}</p>
                </div>
                
                <div className="text-center">
                  <div className="inline-block bg-secondary-100 rounded-lg p-4 mb-2">
                    <CheckCircle className="h-8 w-8 text-secondary-600" />
                  </div>
                  <p className="text-sm text-gray-600">Referrals</p>
                  <p className="font-medium text-secondary-600">{referrals.length}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Recent Activity</h4>
                {screenings.slice(0, 3).map((screening) => (
                  <div key={screening.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Eye className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {screening.test_type.replace('_', ' ').toUpperCase()}
                        </p>
                        <p className="text-xs text-gray-500">{formatDate(screening.test_date)}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${getSeverityColor(screening.severity)}-100 text-${getSeverityColor(screening.severity)}-800`}>
                      {screening.severity}
                    </span>
                  </div>
                ))}
                
                {screenings.length === 0 && (
                  <div className="text-center py-4 text-gray-500">
                    <Eye className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No screenings yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-4">
                <button className="flex items-center justify-center space-x-2 p-3 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100">
                  <Eye className="h-5 w-5" />
                  <span>New Vision Test</span>
                </button>
                <button className="flex items-center justify-center space-x-2 p-3 bg-secondary-50 text-secondary-600 rounded-lg hover:bg-secondary-100">
                  <MapPin className="h-5 w-5" />
                  <span>Find Clinics</span>
                </button>
                <button className="flex items-center justify-center space-x-2 p-3 bg-success-50 text-success-600 rounded-lg hover:bg-success-100">
                  <Download className="h-5 w-5" />
                  <span>Download Results</span>
                </button>
                <button className="flex items-center justify-center space-x-2 p-3 bg-warning-50 text-warning-600 rounded-lg hover:bg-warning-100">
                  <Bell className="h-5 w-5" />
                  <span>Set Reminders</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Screenings Tab */}
      {activeTab === 'screenings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Your Screenings</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Eye className="h-4 w-4" />
              <span>{screenings.length} test{screenings.length !== 1 ? 's' : ''}</span>
            </div>
          </div>

          {screenings.length === 0 ? (
            <div className="card text-center py-12">
              <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No screenings yet</h3>
              <p className="text-gray-600 mb-4">
                Complete your first vision test to see results here
              </p>
              <button className="btn-primary">Start Vision Test</button>
            </div>
          ) : (
            <div className="grid gap-4">
              {screenings.map((screening) => (
                <div key={screening.id} className="card hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <Eye className="h-5 w-5 text-primary-600" />
                        <h3 className="font-semibold text-gray-900">
                          {screening.test_type.replace('_', ' ').toUpperCase()}
                        </h3>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${getSeverityColor(screening.severity)}-100 text-${getSeverityColor(screening.severity)}-800`}>
                          {screening.severity}
                        </span>
                      </div>
                      
                      <div className="grid md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Date</p>
                          <p className="font-medium">{formatDate(screening.test_date)}</p>
                        </div>
                        {screening.acuity && (
                          <div>
                            <p className="text-gray-500">Acuity</p>
                            <p className="font-medium">{screening.acuity}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-gray-500">Recommendations</p>
                          <p className="font-medium truncate">{screening.recommendations}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Referrals Tab */}
      {activeTab === 'referrals' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Your Referrals</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <CheckCircle className="h-4 w-4" />
              <span>{referrals.length} referral{referrals.length !== 1 ? 's' : ''}</span>
            </div>
          </div>

          {referrals.length === 0 ? (
            <div className="card text-center py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No referrals yet</h3>
              <p className="text-gray-600 mb-4">
                Get a referral to a clinic after completing your screening
              </p>
              <button className="btn-primary">Find Clinics</button>
            </div>
          ) : (
            <div className="grid gap-4">
              {referrals.map((referral) => (
                <div key={referral.id} className="card hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <CheckCircle className="h-5 w-5 text-primary-600" />
                        <h3 className="font-semibold text-gray-900">{referral.clinic_name}</h3>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${getReferralStatusColor(referral.status)}-100 text-${getReferralStatusColor(referral.status)}-800`}>
                          {referral.status}
                        </span>
                      </div>
                      
                      <div className="grid md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Referral Code</p>
                          <p className="font-medium font-mono">{referral.referral_code}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Issued</p>
                          <p className="font-medium">{formatDate(referral.issued_date)}</p>
                        </div>
                        {referral.completed_date && (
                          <div>
                            <p className="text-gray-500">Completed</p>
                            <p className="font-medium">{formatDate(referral.completed_date)}</p>
                          </div>
                        )}
                      </div>
                      
                      {referral.diagnosis && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-600">
                            <strong>Diagnosis:</strong> {referral.diagnosis}
                          </p>
                          {referral.treatment && (
                            <p className="text-sm text-gray-600 mt-1">
                              <strong>Treatment:</strong> {referral.treatment}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Settings</h3>
              
              {editMode ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="input-field"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Age
                      </label>
                      <input
                        type="number"
                        value={formData.age}
                        onChange={(e) => setFormData({...formData, age: parseInt(e.target.value)})}
                        className="input-field"
                        min="0"
                        max="120"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Gender
                      </label>
                      <select
                        value={formData.gender}
                        onChange={(e) => setFormData({...formData, gender: e.target.value})}
                        className="input-field"
                      >
                        <option value="">Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex space-x-3">
                    <button type="submit" className="btn-primary">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">Name</span>
                    <span className="font-medium">{user?.name}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">Email</span>
                    <span className="font-medium">{user?.email}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">Phone</span>
                    <span className="font-medium">{user?.phone || 'Not provided'}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">Age</span>
                    <span className="font-medium">{user?.age || 'Not provided'}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">Gender</span>
                    <span className="font-medium capitalize">{user?.gender || 'Not provided'}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Notification Preferences</h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between">
                  <span className="text-gray-700">Email notifications</span>
                  <input type="checkbox" defaultChecked className="rounded" />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-gray-700">SMS notifications</span>
                  <input type="checkbox" className="rounded" />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-gray-700">Test reminders</span>
                  <input type="checkbox" defaultChecked className="rounded" />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy & Security</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg">
                  <Shield className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Privacy Settings</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg">
                  <Settings className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Security Settings</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg">
                  <Download className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Download My Data</span>
                </button>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Support</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Contact Support</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">Help Center</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
