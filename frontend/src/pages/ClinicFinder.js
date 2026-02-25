import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Star, Navigation, Filter, Search, ExternalLink, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ClinicFinder = () => {
  const navigate = useNavigate();
  const [clinics, setClinics] = useState([]);
  const [filteredClinics, setFilteredClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    serviceType: '',
    pricingRange: '',
    verifiedOnly: false,
    maxDistance: 50
  });
  const [showFilters, setShowFilters] = useState(false);

  const serviceTypes = [
    { value: 'general_eye_exam', label: 'General Eye Exam' },
    { value: 'glasses_prescription', label: 'Glasses Prescription' },
    { value: 'contact_lenses', label: 'Contact Lenses' },
    { value: 'pediatric_eye_care', label: 'Pediatric Eye Care' },
    { value: 'surgical_consultation', label: 'Surgical Consultation' },
    { value: 'emergency_eye_care', label: 'Emergency Eye Care' }
  ];

  const pricingRanges = ['Affordable', 'Moderate', 'Premium'];

  useEffect(() => {
    getUserLocation();
    fetchClinics();
  }, []);

  useEffect(() => {
    filterClinics();
  }, [clinics, searchQuery, filters, userLocation]);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Could not get your location. Showing all clinics.');
        }
      );
    }
  };

  const fetchClinics = async () => {
    try {
      setLoading(true);
      
      // First try to get clinics from our backend
      const backendResponse = await fetch('http://localhost:8000/api/clinics');
      if (backendResponse.ok) {
        const backendData = await backendResponse.json();
        
        if (userLocation) {
          const clinicsWithDistance = backendData.clinics.map(clinic => ({
            ...clinic,
            distance: calculateDistance(
              userLocation.lat,
              userLocation.lng,
              clinic.location.lat,
              clinic.location.lng
            )
          }));
          setClinics(clinicsWithDistance);
        } else {
          setClinics(backendData.clinics);
        }
      }
      
      // If user location is available, also fetch from external API for more options
      if (userLocation) {
        try {
          const geoapifyResponse = await fetch(
            `https://api.geoapify.com/v2/places?categories=healthcare.clinic,healthcare.hospital&filter=circle:${userLocation.lng},${userLocation.lat},50000&apiKey=${process.env.REACT_APP_GEOAPIFY_API_KEY || 'demo'}`
          );
          
          if (geoapifyResponse.ok) {
            const geoapifyData = await geoapifyResponse.json();
            
            // Convert external API results to our format
            const externalClinics = geoapifyData.features.map((place, index) => ({
              id: `external-${index}`,
              name: place.properties.name || 'Unknown Clinic',
              address: place.properties.address_line2 || place.properties.formatted || 'Address not available',
              phone: place.properties.phone || '+254-XXX-XXX-XXX',
              email: place.properties.email || null,
              location: {
                lat: place.properties.lat,
                lng: place.properties.lon
              },
              services: ['general_eye_exam'], // Default service
              operating_hours: {
                monday: '9:00 AM - 5:00 PM',
                tuesday: '9:00 AM - 5:00 PM',
                wednesday: '9:00 AM - 5:00 PM',
                thursday: '9:00 AM - 5:00 PM',
                friday: '9:00 AM - 5:00 PM',
                saturday: '9:00 AM - 1:00 PM',
                sunday: 'Closed'
              },
              pricing_range: 'Moderate',
              rating: null,
              verified: false,
              external: true // Mark as from external API
            }));
            
            // Combine backend and external clinics
            const allClinics = [...clinics, ...externalClinics];
            
            // Sort by distance and remove duplicates
            const uniqueClinics = allClinics.filter((clinic, index, self) =>
              index === self.findIndex((c) => 
                c.name === clinic.name && 
                c.address === clinic.address
              )
            );
            
            if (userLocation) {
              uniqueClinics.sort((a, b) => (a.distance || 0) - (b.distance || 0));
            }
            
            setClinics(uniqueClinics);
          }
        } catch (error) {
          console.error('Error fetching external clinics:', error);
          // Continue with backend clinics only
        }
      }
    } catch (error) {
      console.error('Error fetching clinics:', error);
      toast.error('Failed to load clinics');
    } finally {
      setLoading(false);
    }
  };

  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c * 10) / 10; // Round to 1 decimal place
  };

  const filterClinics = () => {
    let filtered = [...clinics];

    // Search query filter
    if (searchQuery) {
      filtered = filtered.filter(clinic =>
        clinic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clinic.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Service type filter
    if (filters.serviceType) {
      filtered = filtered.filter(clinic =>
        clinic.services.includes(filters.serviceType)
      );
    }

    // Pricing range filter
    if (filters.pricingRange) {
      filtered = filtered.filter(clinic =>
        clinic.pricing_range === filters.pricingRange
      );
    }

    // Verified only filter
    if (filters.verifiedOnly) {
      filtered = filtered.filter(clinic => clinic.verified);
    }

    // Distance filter
    if (userLocation && filters.maxDistance) {
      filtered = filtered.filter(clinic =>
        clinic.distance <= filters.maxDistance
      );
    }

    // Sort by distance if available
    if (userLocation) {
      filtered.sort((a, b) => a.distance - b.distance);
    }

    setFilteredClinics(filtered);
  };

  const handleCall = (phone) => {
    window.open(`tel:${phone}`);
  };

  const handleWhatsApp = (phone) => {
    const whatsappNumber = phone.replace(/[^\d+]/g, '');
    window.open(`https://wa.me/${whatsappNumber}`);
  };

  const handleDirections = (clinic) => {
    if (userLocation) {
      const url = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${clinic.location.lat},${clinic.location.lng}`;
      window.open(url, '_blank');
    } else {
      const url = `https://www.google.com/maps/search/?api=1&query=${clinic.location.lat},${clinic.location.lng}`;
      window.open(url, '_blank');
    }
  };

  const handleReferral = async (clinicId) => {
    try {
      // TODO: Get user ID from auth context
      const referralData = {
        user_id: "user_id_here",
        clinic_id: clinicId,
        screening_id: "screening_id_here"
      };

      const response = await fetch('http://localhost:8000/api/referrals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(referralData)
      });

      if (response.ok) {
        const data = await response.json();
        toast.success('Referral created successfully!');
        navigate('/profile');
      } else {
        toast.error('Failed to create referral');
      }
    } catch (error) {
      console.error('Error creating referral:', error);
      toast.error('Error creating referral');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
          }`}
        />
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading nearby clinics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Find Eye Care Clinics</h1>
        <p className="text-gray-600">Locate trusted eye care professionals near you</p>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search clinics by name or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </button>
        </div>

        {showFilters && (
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Type
                </label>
                <select
                  value={filters.serviceType}
                  onChange={(e) => setFilters({...filters, serviceType: e.target.value})}
                  className="input-field"
                >
                  <option value="">All Services</option>
                  {serviceTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pricing Range
                </label>
                <select
                  value={filters.pricingRange}
                  onChange={(e) => setFilters({...filters, pricingRange: e.target.value})}
                  className="input-field"
                >
                  <option value="">All Prices</option>
                  {pricingRanges.map(range => (
                    <option key={range} value={range}>{range}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Distance (km)
                </label>
                <input
                  type="number"
                  value={filters.maxDistance}
                  onChange={(e) => setFilters({...filters, maxDistance: parseInt(e.target.value) || 50})}
                  className="input-field"
                  min="1"
                  max="200"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="verified"
                checked={filters.verifiedOnly}
                onChange={(e) => setFilters({...filters, verifiedOnly: e.target.checked})}
                className="rounded"
              />
              <label htmlFor="verified" className="text-sm text-gray-700">
                Show verified clinics only
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-gray-600">
          Found {filteredClinics.length} clinic{filteredClinics.length !== 1 ? 's' : ''}
          {userLocation && ' near you'}
        </p>
        {userLocation && (
          <button
            onClick={getUserLocation}
            className="text-primary-600 hover:text-primary-700 text-sm"
          >
            <MapPin className="h-4 w-4 inline mr-1" />
            Update Location
          </button>
        )}
      </div>

      {/* Clinics List */}
      <div className="space-y-4">
        {filteredClinics.map((clinic) => (
          <div key={clinic.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              {/* Clinic Info */}
              <div className="flex-1 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {clinic.name}
                      {clinic.verified && (
                        <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-success-100 text-success-800">
                          Verified
                        </span>
                      )}
                    </h3>
                    <div className="flex items-center space-x-1 mt-1">
                      {renderStars(clinic.rating || 0)}
                      <span className="text-sm text-gray-600 ml-1">
                        {clinic.rating || 'No rating'}
                      </span>
                    </div>
                  </div>
                  {clinic.distance && (
                    <div className="text-right">
                      <p className="text-lg font-semibold text-primary-600">
                        {clinic.distance} km
                      </p>
                      <p className="text-xs text-gray-500">away</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                    <p className="text-gray-600 text-sm">{clinic.address}</p>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {clinic.operating_hours.monday}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {clinic.pricing_range}
                      </span>
                      {clinic.external && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          External Source
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {clinic.services.map((service, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                    >
                      {serviceTypes.find(type => type.value === service)?.label || service}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col space-y-2 lg:min-w-0">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleCall(clinic.phone)}
                    className="flex items-center justify-center space-x-1 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call</span>
                  </button>
                  <button
                    onClick={() => handleWhatsApp(clinic.phone)}
                    className="flex items-center justify-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    onClick={() => handleDirections(clinic)}
                    className="flex items-center justify-center space-x-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                  >
                    <Navigation className="h-4 w-4" />
                    <span>Directions</span>
                  </button>
                  <button
                    onClick={() => handleReferral(clinic.id)}
                    className="flex items-center justify-center space-x-1 px-3 py-2 bg-secondary-600 text-white rounded-lg hover:bg-secondary-700 text-sm"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Get Referral</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredClinics.length === 0 && (
        <div className="text-center py-12">
          <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No clinics found</h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your filters or search terms
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setFilters({
                serviceType: '',
                pricingRange: '',
                verifiedOnly: false,
                maxDistance: 50
              });
            }}
            className="btn-primary"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default ClinicFinder;
