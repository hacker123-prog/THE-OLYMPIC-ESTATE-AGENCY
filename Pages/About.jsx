import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Building2, Users, Award, Target, CheckCircle, ArrowRight,
  Shield, Clock, Star, Heart, TrendingUp, MapPin
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function About() {
  const stats = [
    { value: '15+', label: 'Years Experience' },
    { value: '500+', label: 'Properties Sold' },
    { value: '1000+', label: 'Happy Clients' },
    { value: '20+', label: 'DHA Locations' }
  ];

  const values = [
    { icon: Shield, title: 'Integrity', description: 'We maintain complete transparency in all our dealings and documentation.' },
    { icon: Users, title: 'Client First', description: 'Your satisfaction is our priority. We listen, understand, and deliver.' },
    { icon: Award, title: 'Excellence', description: 'We strive for excellence in every transaction and interaction.' },
    { icon: Heart, title: 'Trust', description: 'Building long-term relationships based on trust and reliability.' }
  ];

  const services = [
    { icon: Building2, title: 'Property Sales', description: 'Complete assistance in buying and selling residential and commercial properties.' },
    { icon: TrendingUp, title: 'Investment Advisory', description: 'Expert guidance on real estate investments and market trends in DHA.' },
    { icon: MapPin, title: 'Property Management', description: 'Comprehensive property management services for landlords and investors.' },
    { icon: Star, title: 'Premium Listings', description: 'Access to exclusive and premium property listings across all DHA phases.' }
  ];

  const team = [
    { name: 'Ahmed Khan', role: 'CEO & Founder', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80' },
    { name: 'Sarah Ali', role: 'Head of Sales', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80' },
    { name: 'Omar Hassan', role: 'Property Consultant', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80' },
    { name: 'Fatima Shah', role: 'Marketing Director', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative bg-[#1a365d] py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&q=80"
            alt="Office"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <span className="text-amber-400 font-semibold text-sm uppercase tracking-widest">About Us</span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mt-4 mb-6">
              Your Trusted Partner in DHA Karachi Real Estate
            </h1>
            <p className="text-xl text-gray-300 leading-relaxed">
              For over 15 years, The Olympic Estate has been helping families find their dream homes in the most prestigious areas of Defence Housing Authority, Karachi.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Stats */}
      <div className="container mx-auto px-4 -mt-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-6 text-center border-0 shadow-lg rounded-2xl bg-white">
                <p className="text-4xl font-bold text-[#1a365d]">{stat.value}</p>
                <p className="text-gray-500 mt-1">{stat.label}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Story Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">Our Story</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1a365d] mt-2 mb-6">
              Building Dreams, One Property at a Time
            </h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              Founded in 2009, The Olympic Estate started with a simple mission: to make the process of buying, selling, and renting properties in DHA Karachi as smooth and transparent as possible.
            </p>
            <p className="text-gray-600 leading-relaxed mb-6">
              Over the years, we have built a reputation for integrity, expertise, and exceptional customer service. Our deep knowledge of every phase and sector in DHA, combined with our extensive network, allows us to match our clients with their perfect properties.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Today, we are proud to be one of the most trusted real estate agencies in DHA Karachi, having helped thousands of families find their dream homes and investors maximize their returns.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80"
                alt="Our Team"
                className="w-full h-[500px] object-cover"
              />
            </div>
            <div className="absolute -bottom-8 -left-8 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl" />
            <div className="absolute -top-8 -right-8 w-48 h-48 bg-[#1a365d]/20 rounded-full blur-3xl" />
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">Our Values</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1a365d] mt-2">What Drives Us</h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="p-6 text-center border-0 shadow-md hover:shadow-xl transition-shadow rounded-2xl h-full">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-8 h-8 text-amber-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-gray-600">{value.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">What We Offer</span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1a365d] mt-2">Our Services</h2>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {services.map((service, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-8 border-0 shadow-md hover:shadow-xl transition-all rounded-2xl group hover:-translate-y-1">
                <div className="flex gap-6">
                  <div className="w-16 h-16 bg-[#1a365d]/10 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-amber-500 transition-colors">
                    <service.icon className="w-8 h-8 text-[#1a365d] group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{service.title}</h3>
                    <p className="text-gray-600">{service.description}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="bg-gray-100 py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-amber-500 font-semibold text-sm uppercase tracking-widest">Our Team</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1a365d] mt-2">Meet Our Experts</h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="overflow-hidden border-0 shadow-md rounded-2xl group">
                  <div className="relative h-72 overflow-hidden">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <CardContent className="p-6 text-center">
                    <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
                    <p className="text-amber-600">{member.role}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#1a365d] py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Find Your Dream Property?
            </h2>
            <p className="text-xl text-gray-300 mb-10">
              Let our experienced team help you navigate the DHA Karachi real estate market and find the perfect property for your needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl('Properties')}>
                <Button className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-full px-8 py-6 text-lg shadow-lg shadow-amber-500/30">
                  Browse Properties
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl('Contact')}>
                <Button variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-[#1a365d] rounded-full px-8 py-6 text-lg">
                  Contact Us
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}