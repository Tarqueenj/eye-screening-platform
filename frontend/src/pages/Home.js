import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, MapPin, BarChart3, Shield, Smartphone, Users, CheckCircle, ArrowRight } from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: Eye,
      title: 'Vision Acuity Test',
      description: 'Standardized Snellen-style tests optimized for smartphones with device calibration.',
      link: '/vision-test',
      color: 'primary'
    },
    {
      icon: Eye,
      title: 'Color Vision Screening',
      description: 'Digital Ishihara plates with randomized sequences for accurate color vision testing.',
      link: '/color-vision-test',
      color: 'secondary'
    },
    {
      icon: MapPin,
      title: 'Clinic Finder',
      description: 'Locate nearby eye care professionals with filters for services, distance, and pricing.',
      link: '/clinic-finder',
      color: 'success'
    },
    {
      icon: BarChart3,
      title: 'Care Tracking',
      description: 'Track your journey from screening to treatment with referral codes and follow-ups.',
      link: '/profile',
      color: 'warning'
    }
  ];

  const stats = [
    { number: '2M+', label: 'Kenyans with vision problems' },
    { number: '80%', label: 'Undiagnosed in rural areas' },
    { number: '95%', label: 'Smartphone penetration' },
    { number: '50%', label: 'Preventable cases' }
  ];

  const benefits = [
    'Early detection of vision problems',
    'Affordable screening solution',
    'Access to professional care',
    'Track treatment progress',
    'Multilingual support (English/Swahili)',
    'Works offline'
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8 py-12">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
            Vision Care for
            <span className="text-gradient-primary"> Every Kenyan</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Accessible, affordable, and validated eye screening through your smartphone. 
            Early detection that connects you to professional care.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/vision-test" className="btn-primary text-lg">
            Start Vision Test
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
          <Link to="/color-vision-test" className="btn-secondary text-lg">
            Color Vision Test
          </Link>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="text-center card">
            <div className="text-3xl font-bold text-primary-600">{stat.number}</div>
            <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* Features Grid */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Core Features</h2>
          <p className="text-gray-600 mt-2">Comprehensive eye care screening at your fingertips</p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Link
              key={index}
              to={feature.link}
              className="card hover:shadow-xl transition-all duration-300 group cursor-pointer"
            >
              <div className="space-y-4">
                <div className={`w-12 h-12 bg-${feature.color}-100 rounded-lg flex items-center justify-center group-hover:bg-${feature.color}-200 transition-colors`}>
                  <feature.icon className={`h-6 w-6 text-${feature.color}-600`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">{feature.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="grid md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-gray-900">Why Choose EyeScreen?</h2>
          <div className="space-y-4">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-success-500 flex-shrink-0" />
                <span className="text-gray-700">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-2xl p-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-primary-600" />
              <h3 className="text-xl font-semibold">Clinically Validated</h3>
            </div>
            <p className="text-gray-600">
              Our screening algorithms are validated through clinical studies across Kenya, 
              ensuring accuracy across different devices and environmental conditions.
            </p>
            <div className="flex items-center space-x-3">
              <Smartphone className="h-8 w-8 text-secondary-600" />
              <h3 className="text-xl font-semibold">Mobile Optimized</h3>
            </div>
            <p className="text-gray-600">
              Works on any smartphone, offline-first design, and optimized for low-end devices 
              commonly used across Kenya.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-8 text-center text-white">
        <h2 className="text-3xl font-bold mb-4">Ready to Check Your Vision?</h2>
        <p className="text-xl mb-6 opacity-90">
          Join thousands of Kenyans taking control of their eye health today.
        </p>
        <Link to="/vision-test" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
          Start Free Screening
        </Link>
      </section>
    </div>
  );
};

export default Home;
