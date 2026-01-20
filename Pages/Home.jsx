import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Shield, Clock, Award, Star, ChevronRight, Building2, MapPin, Users, Home as HomeIcon, CheckCircle, TrendingUp, Zap, Gift } from 'lucide-react';
import { motion } from 'framer-motion';
import HeroSection from '@/components/HeroSection';
import PropertyCard from '@/components/PropertyCard';
import LocationCard from '@/components/LocationCard';
import RecentlyViewed from '@/components/RecentlyViewed';
import WelcomePopup from '@/components/WelcomePopup';

const LOCATION_IMAGES = {
  "DHA Phase 5": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
  "DHA Phase 6": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
  "DHA Phase 7": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80",
  "DHA Phase 8": "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80",
  "Creek Vista": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
  "Emaar Crescent Bay": "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80"
};

export default function Home() {
  const { data: properties = [], isLoading, error: propertiesError } = useQuery({
    queryKey: ['featured-properties'],
    queryFn: async () => {
      try {
        return await apiClient.entities.Property.filter({ featured: true }, '-created_date', 6);
      } catch (error) {
        console.error('Error fetching featured properties:', error);
        return [];
      }
    }
  });

  const { data: allProperties = [], error: allPropertiesError } = useQuery({
    queryKey: ['all-properties-count'],
    queryFn: async () => {
      try {
        return await apiClient.entities.Property.list();
      } catch (error) {
        console.error('Error fetching all properties:', error);
        return [];
      }
    }
  });

  const { data: testimonials = [], error: testimonialsError } = useQuery({
    queryKey: ['featured-testimonials'],
    queryFn: async () => {
      try {
        return await apiClient.entities.Testimonial.filter({ featured: true }, '-created_date', 6);
      } catch (error) {
        console.error('Error fetching testimonials:', error);
        return [];
      }
    }
  });

  // Calculate property count per location
  const locationCounts = allProperties.reduce((acc, prop) => {
    acc[prop.location] = (acc[prop.location] || 0) + 1;
    return acc;
  }, {});

  const features = [
    { icon: Shield, title: 'Verified Properties', desc: 'All listings are verified for authenticity' },
    { icon: Clock, title: 'Quick Response', desc: 'Get responses within 24 hours' },
    { icon: Award, title: '15+ Years Experience', desc: 'Trusted expertise in DHA real estate' },
    { icon: Star, title: 'Premium Service', desc: 'Personalized property consultation' }
  ];

  const propertyTypes = [
    { type: 'Houses', count: allProperties.filter(p => p.property_type === 'house').length, icon: HomeIcon },
    { type: 'Apartments', count: allProperties.filter(p => p.property_type === 'apartment').length, icon: Building2 },
    { type: 'Plots', count: allProperties.filter(p => p.property_type === 'plot').length, icon: MapPin },
    { type: 'Commercial', count: allProperties.filter(p => p.property_type === 'commercial').length, icon: Users }
  ];

  return (
    <div>
      {/* Welcome Popup */}
      <WelcomePopup />
      
      {/* Hero Section */}
      <HeroSection />

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <Card className="p-6 text-center border-0 shadow-lg hover:shadow-xl transition-shadow rounded-2xl group">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-8 h-8 text-amber-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-500">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recently Viewed */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <RecentlyViewed />
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">Featured Listings</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1a365d] mt-2 mb-4">Premium Properties in DHA</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Handpicked luxury properties in the most sought-after locations of Defence Housing Authority, Karachi
            </p>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {[1,2,3].map(i => (
                <div key={i} className="bg-white rounded-2xl h-96 animate-pulse" />
              ))}
            </div>
          ) : properties.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {properties.map((property, i) => (
                <PropertyCard key={property.id} property={property} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl">
              <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No featured properties yet</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Link to={createPageUrl('Properties')}>
              <Button className="bg-[#1a365d] hover:bg-[#1a365d]/90 text-white rounded-full px-8 py-6 text-lg">
                View All Properties
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Property Types */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">Browse By</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1a365d] mt-2">Property Types</h2>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {propertyTypes.map((item, i) => (
              <motion.div
                key={item.type}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link to={createPageUrl(`Properties?type=${item.type.toLowerCase().slice(0, -1)}`)}>
                  <Card className="p-8 text-center border-0 shadow-md hover:shadow-xl transition-all rounded-2xl group cursor-pointer hover:-translate-y-2">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#1a365d]/10 to-[#1a365d]/5 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-amber-100 transition-colors">
                      <item.icon className="w-8 h-8 text-[#1a365d] group-hover:text-amber-600 transition-colors" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.type}</h3>
                    <p className="text-gray-500">{item.count} Properties</p>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Locations */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end md:justify-between mb-12"
          >
            <div>
              <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">Explore</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1a365d] mt-2">Popular Locations</h2>
            </div>
            <Link to={createPageUrl('Locations')} className="mt-4 md:mt-0">
              <Button variant="ghost" className="text-[#1a365d] hover:text-amber-600">
                View All Locations
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-6">
            {Object.entries(LOCATION_IMAGES).map(([location, image], i) => (
              <LocationCard
                key={location}
                location={location}
                image={image}
                propertyCount={locationCounts[location] || 0}
                index={i}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">Testimonials</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1a365d] mt-2 mb-4">What Our Clients Say</h2>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((testimonial, i) => (
                <motion.div
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow rounded-2xl">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <img
                          src={testimonial.photo || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=200'}
                          alt={testimonial.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-900">{testimonial.name}</h3>
                          <div className="flex gap-1 mt-1">
                            {[...Array(5)].map((_, j) => (
                              <Star key={j} className={`w-4 h-4 ${j < testimonial.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-600 leading-relaxed">{testimonial.feedback}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-20 bg-[#1a365d] text-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold text-white mb-4">Why Choose The Olympic Estate</h2>
              <p className="text-gray-300 max-w-2xl">
                Your trusted partner for premium real estate in DHA Karachi
              </p>
            </motion.div>
          </div>

          <div className="flex flex-col gap-4 mt-8">
            {[
              'Complete transparency in all transactions',
              'Expert knowledge of DHA regulations',
              'Verified and legal property documentation',
              'After-sale support and assistance'
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-amber-400 flex-shrink-0" />
                <span className="text-gray-200">{item}</span>
              </div>
            ))}
          </div>

          <Link to={createPageUrl('Contact')}>
            <Button className="mt-10 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-full px-8 py-6 text-lg shadow-lg shadow-amber-500/30">
              Get Free Consultation
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
