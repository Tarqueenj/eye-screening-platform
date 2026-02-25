import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Calendar, TrendingUp, Download, Share2, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';

const Results = () => {
  const navigate = useNavigate();
  const [userScreenings, setUserScreenings] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedScreening, setSelectedScreening] = useState(null);
  const [showQRCode, setShowQRCode] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      // Fetch user screenings
      const screeningsResponse = await fetch('http://localhost:8000/api/screenings/user/user_id_here', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (screeningsResponse.ok) {
        const screeningsData = await screeningsResponse.json();
        setUserScreenings(screeningsData.screenings);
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
      toast.error('Failed to load your results');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'severe': return 'danger';
      case 'moderate': return 'warning';
      case 'mild': return 'warning';
      default: return 'success';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'severe': return AlertCircle;
      case 'moderate': return AlertCircle;
      case 'mild': return AlertCircle;
      default: return CheckCircle;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const downloadResults = () => {
    // Create a simple text report
    const report = `
Eye Screening Results Report
Generated: ${new Date().toLocaleDateString()}

Recent Screenings:
${userScreenings.map(screening => `
- ${screening.test_type.replace('_', ' ').toUpperCase()}
  Date: ${formatDate(screening.test_date)}
  Result: ${screening.acuity || 'N/A'}
  Severity: ${screening.severity}
  Recommendations: ${screening.recommendations}
`).join('\n')}

Referrals:
${referrals.map(referral => `
- ${referral.clinic_name}
  Code: ${referral.referral_code}
  Status: ${referral.status}
  Issued: ${formatDate(referral.issued_date)}
  ${referral.completed_date ? `Completed: ${formatDate(referral.completed_date)}` : ''}
  ${referral.diagnosis ? `Diagnosis: ${referral.diagnosis}` : ''}
`).join('\n')}
    `.trim();

    // Create and download file
    const blob = new Blob([report], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eye-screening-results-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast.success('Results downloaded successfully!');
  };

  const shareResults = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'My Eye Screening Results',
          text: `I completed my eye screening. Check out my results and find clinics near you!`,
          url: window.location.href
        });
      } else {
        // Fallback - copy to clipboard
        const text = `My Eye Screening Results - ${window.location.href}`;
        await navigator.clipboard.writeText(text);
        toast.success('Results link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing results:', error);
      toast.error('Failed to share results');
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

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Your Screening Results</h1>
        <p className="text-gray-600">Track your vision health and referral progress</p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={downloadResults}
          className="flex items-center justify-center space-x-2 btn-primary"
        >
          <Download className="h-5 w-5" />
          <span>Download Report</span>
        </button>
        <button
          onClick={shareResults}
          className="flex items-center justify-center space-x-2 btn-secondary"
        >
          <Share2 className="h-5 w-5" />
          <span>Share Results</span>
        </button>
        <button
          onClick={() => navigate('/vision-test')}
          className="flex items-center justify-center space-x-2 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <Eye className="h-5 w-5" />
          <span>New Test</span>
        </button>
      </div>

      {/* Recent Screenings */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Recent Screenings</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4" />
            <span>{userScreenings.length} test{userScreenings.length !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {userScreenings.length === 0 ? (
          <div className="card text-center py-8">
            <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No screenings yet</h3>
            <p className="text-gray-600 mb-4">
              Complete your first vision test to see results here
            </p>
            <button
              onClick={() => navigate('/vision-test')}
              className="btn-primary"
            >
              Start Vision Test
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {userScreenings.map((screening) => {
              const SeverityIcon = getSeverityIcon(screening.severity);
              return (
                <div key={screening.id} className="card hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <SeverityIcon className={`h-5 w-5 text-${getSeverityColor(screening.severity)}-600`} />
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
                    
                    <button
                      onClick={() => setSelectedScreening(screening)}
                      className="ml-4 text-primary-600 hover:text-primary-700"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Referrals */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Your Referrals</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <TrendingUp className="h-4 w-4" />
            <span>{referrals.length} referral{referrals.length !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {referrals.length === 0 ? (
          <div className="card text-center py-8">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No referrals yet</h3>
            <p className="text-gray-600 mb-4">
              Get a referral to a clinic after completing your screening
            </p>
            <button
              onClick={() => navigate('/clinic-finder')}
              className="btn-primary"
            >
              Find Clinics
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {referrals.map((referral) => (
              <div key={referral.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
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
                  
                  <div className="ml-4 flex flex-col space-y-2">
                    <button
                      onClick={() => setShowQRCode(referral.referral_code)}
                      className="text-primary-600 hover:text-primary-700 text-sm"
                    >
                      Show QR
                    </button>
                    {referral.status === 'issued' && (
                      <button
                        onClick={() => navigate('/clinic-finder')}
                        className="text-secondary-600 hover:text-secondary-700 text-sm"
                      >
                        Contact Clinic
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      {showQRCode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Referral QR Code</h3>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <QRCode
                value={`REFERRAL:${showQRCode}`}
                size={200}
                level="H"
                includeMargin={true}
              />
            </div>
            <p className="text-sm text-gray-600 text-center mt-4">
              Code: {showQRCode}
            </p>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowQRCode(false)}
                className="flex-1 btn-secondary"
              >
                Close
              </button>
              <button
                onClick={() => {
                  // Save QR code as image
                  const svg = document.querySelector('#qr-code svg');
                  if (svg) {
                    const svgData = new XMLSerializer().serializeToString(svg);
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    const img = new Image();
                    img.onload = function() {
                      canvas.width = img.width;
                      canvas.height = img.height;
                      ctx.drawImage(img, 0, 0);
                      const pngFile = canvas.toDataURL('image/png');
                      const downloadLink = document.createElement('a');
                      downloadLink.download = `referral-qr-${showQRCode}.png`;
                      downloadLink.href = pngFile;
                      downloadLink.click();
                    };
                    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
                    toast.success('QR code downloaded!');
                  }
                }}
                className="flex-1 btn-primary"
              >
                Save QR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Screening Modal */}
      {selectedScreening && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {selectedScreening.test_type.replace('_', ' ').toUpperCase()} Test Details
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Test Date</p>
                  <p className="font-medium">{formatDate(selectedScreening.test_date)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Severity</p>
                  <p className="font-medium capitalize">{selectedScreening.severity}</p>
                </div>
                {selectedScreening.acuity && (
                  <div>
                    <p className="text-sm text-gray-500">Visual Acuity</p>
                    <p className="font-medium">{selectedScreening.acuity}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-500">Test Type</p>
                  <p className="font-medium capitalize">{selectedScreening.test_type.replace('_', ' ')}</p>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-gray-500 mb-2">Recommendations</p>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-gray-700">{selectedScreening.recommendations}</p>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setSelectedScreening(null)}
                className="flex-1 btn-secondary"
              >
                Close
              </button>
              <button
                onClick={() => {
                  navigate('/clinic-finder');
                  setSelectedScreening(null);
                }}
                className="flex-1 btn-primary"
              >
                Find Clinics
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Results;
