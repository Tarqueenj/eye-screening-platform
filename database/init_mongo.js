// MongoDB Initialization Script for Eye Screening Platform

// Create database and collections
db = db.getSiblingDB('eye_screening_platform');

// Create users collection with indexes
db.createCollection('users');
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "phone": 1 }, { sparse: true });
db.users.createIndex({ "location": "2dsphere" });

// Create screenings collection with indexes
db.createCollection('screenings');
db.screenings.createIndex({ "user_id": 1 });
db.screenings.createIndex({ "test_type": 1 });
db.screenings.createIndex({ "test_date": -1 });
db.screenings.createIndex({ "severity": 1 });
db.screenings.createIndex({ "user_id": 1, "test_date": -1 });

// Create clinics collection with indexes
db.createCollection('clinics');
db.clinics.createIndex({ "location": "2dsphere" });
db.clinics.createIndex({ "services": 1 });
db.clinics.createIndex({ "verified": 1 });
db.clinics.createIndex({ "rating": -1 });

// Create referrals collection with indexes
db.createCollection('referrals');
db.referrals.createIndex({ "user_id": 1 });
db.referrals.createIndex({ "clinic_id": 1 });
db.referrals.createIndex({ "referral_code": 1 }, { unique: true });
db.referrals.createIndex({ "status": 1 });
db.referrals.createIndex({ "issued_date": -1 });

// Insert sample clinics in Kenya
db.clinics.insertMany([
  {
    name: "Nairobi Eye Hospital",
    address: "Nairobi Hospital Grounds, Argwings Kodhek Road, Nairobi",
    phone: "+254-20-2711111",
    email: "info@nairobieyehospital.co.ke",
    location: { type: "Point", coordinates: [36.8219, -1.2921] },
    services: ["general_eye_exam", "glasses_prescription", "surgical_consultation", "emergency_eye_care"],
    operating_hours: {
      monday: "8:00 AM - 5:00 PM",
      tuesday: "8:00 AM - 5:00 PM",
      wednesday: "8:00 AM - 5:00 PM",
      thursday: "8:00 AM - 5:00 PM",
      friday: "8:00 AM - 5:00 PM",
      saturday: "9:00 AM - 1:00 PM",
      sunday: "Closed"
    },
    pricing_range: "Premium",
    rating: 4.5,
    verified: true,
    created_at: new Date()
  },
  {
    name: "Kenyatta National Hospital Eye Clinic",
    address: "Hospital Road, Upper Hill, Nairobi",
    phone: "+254-20-2726300",
    email: "eye@knh.co.ke",
    location: { type: "Point", coordinates: [36.8235, -1.2996] },
    services: ["general_eye_exam", "glasses_prescription", "pediatric_eye_care", "surgical_consultation"],
    operating_hours: {
      monday: "8:00 AM - 4:00 PM",
      tuesday: "8:00 AM - 4:00 PM",
      wednesday: "8:00 AM - 4:00 PM",
      thursday: "8:00 AM - 4:00 PM",
      friday: "8:00 AM - 4:00 PM",
      saturday: "9:00 AM - 12:00 PM",
      sunday: "Closed"
    },
    pricing_range: "Affordable",
    rating: 4.2,
    verified: true,
    created_at: new Date()
  },
  {
    name: "Mombasa Eye Care Centre",
    address: "Digo Road, Mombasa",
    phone: "+254-41-2222222",
    email: "info@mombasaeyecare.co.ke",
    location: { type: "Point", coordinates: [39.6682, -4.0435] },
    services: ["general_eye_exam", "glasses_prescription", "contact_lenses"],
    operating_hours: {
      monday: "9:00 AM - 6:00 PM",
      tuesday: "9:00 AM - 6:00 PM",
      wednesday: "9:00 AM - 6:00 PM",
      thursday: "9:00 AM - 6:00 PM",
      friday: "9:00 AM - 6:00 PM",
      saturday: "9:00 AM - 4:00 PM",
      sunday: "10:00 AM - 2:00 PM"
    },
    pricing_range: "Moderate",
    rating: 4.0,
    verified: true,
    created_at: new Date()
  }
]);

print("MongoDB database initialized successfully for Eye Screening Platform");
