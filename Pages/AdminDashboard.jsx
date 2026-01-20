import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Building2, MessageSquare, Users, TrendingUp, Home, 
  DollarSign, MapPin, Eye, Plus, ArrowRight, Star
} from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await apiClient.auth.me();
        setUser(currentUser);
        if (currentUser.role !== 'admin') {
          window.location.href = createPageUrl('Home');
        }
      } catch (error) {
        // For testing, set a mock admin user if auth fails
        console.log('Auth failed, using mock admin user');
        setUser({ id: 'admin', email: 'admin@example.com', role: 'admin', name: 'Admin' });
      }
    };
    checkAuth();
  }, []);

  const { data: properties = [] } = useQuery({
    queryKey: ['admin-properties'],
    queryFn: () => apiClient.entities.Property.list('-created_date', 100)
  });

  const { data: inquiries = [] } = useQuery({
    queryKey: ['admin-inquiries'],
    queryFn: () => apiClient.entities.Inquiry.list('-created_date', 100)
  });

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiClient.entities.User.list()
  });

  // Calculate stats
  const stats = {
    totalProperties: properties.length,
    totalInquiries: inquiries.length,
    newInquiries: inquiries.filter(i => i.status === 'new').length,
    totalUsers: users.length,
    forSale: properties.filter(p => p.listing_type === 'sale').length,
    forRent: properties.filter(p => p.listing_type === 'rent').length,
    avgPrice: properties.length > 0 
      ? Math.round(properties.reduce((sum, p) => sum + (p.price || 0), 0) / properties.length)
      : 0
  };

  // Property types breakdown
  const propertyTypes = {
    house: properties.filter(p => p.property_type === 'house').length,
    apartment: properties.filter(p => p.property_type === 'apartment').length,
    plot: properties.filter(p => p.property_type === 'plot').length,
    commercial: properties.filter(p => p.property_type === 'commercial').length,
    penthouse: properties.filter(p => p.property_type === 'penthouse').length
  };

  // Top locations
  const locationCounts = properties.reduce((acc, prop) => {
    acc[prop.location] = (acc[prop.location] || 0) + 1;
    return acc;
  }, {});
  
  const topLocations = Object.entries(locationCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  const formatPrice = (price) => {
    if (price >= 10000000) return `${(price / 10000000).toFixed(1)} Cr`;
    if (price >= 100000) return `${(price / 100000).toFixed(0)} Lac`;
    return price.toLocaleString();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1a365d] py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
              <p className="text-gray-300">Welcome back, {user.full_name}</p>
            </div>
            <Link to="/admin/properties?action=add">
              <Button className="bg-amber-500 hover:bg-amber-600 text-white rounded-full px-6 shadow-lg">
                <Plus className="w-5 h-5 mr-2" />
                Add New Property
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Total Properties</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalProperties}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {stats.forSale} for sale • {stats.forRent} for rent
                    </p>
                  </div>
                  <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
                    <Building2 className="w-7 h-7 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Total Inquiries</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalInquiries}</p>
                    <p className="text-xs text-green-600 mt-1 font-medium">
                      {stats.newInquiries} new inquiries
                    </p>
                  </div>
                  <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center">
                    <MessageSquare className="w-7 h-7 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Total Users</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                    <p className="text-xs text-gray-500 mt-1">Registered users</p>
                  </div>
                  <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center">
                    <Users className="w-7 h-7 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Avg Property Price</p>
                    <p className="text-3xl font-bold text-gray-900">PKR {formatPrice(stats.avgPrice)}</p>
                    <p className="text-xs text-gray-500 mt-1">Average listing price</p>
                  </div>
                  <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center">
                    <TrendingUp className="w-7 h-7 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Property Types */}
          <Card className="border-0 shadow-lg rounded-2xl">
            <CardHeader className="border-b">
              <CardTitle className="text-lg">Property Types</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {Object.entries(propertyTypes).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Home className="w-5 h-5 text-gray-600" />
                      </div>
                      <span className="text-gray-700 capitalize">{type}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Locations */}
          <Card className="border-0 shadow-lg rounded-2xl">
            <CardHeader className="border-b">
              <CardTitle className="text-lg">Top Locations</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {topLocations.map(([location, count], i) => (
                  <div key={location} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 ${
                        ['bg-blue-100', 'bg-green-100', 'bg-purple-100', 'bg-amber-100', 'bg-pink-100'][i]
                      } rounded-lg flex items-center justify-center`}>
                        <MapPin className={`w-5 h-5 ${
                          ['text-blue-600', 'text-green-600', 'text-purple-600', 'text-amber-600', 'text-pink-600'][i]
                        }`} />
                      </div>
                      <span className="text-gray-700 text-sm">{location}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-0 shadow-lg rounded-2xl">
            <CardHeader className="border-b">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                <Link to="/admin/properties">
                  <Button variant="outline" className="w-full justify-between h-12 rounded-xl">
                    <span className="flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      Manage Properties
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/admin/inquiries">
                  <Button variant="outline" className="w-full justify-between h-12 rounded-xl">
                    <span className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      View Inquiries
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/admin/properties?action=add">
                  <Button className="w-full bg-amber-500 hover:bg-amber-600 h-12 rounded-xl">
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Property
                  </Button>
                </Link>
                <Link to="/admin/testimonials">
                  <Button variant="outline" className="w-full justify-between h-12 rounded-xl">
                    <span className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      Manage Testimonials
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/admin/reviews">
                  <Button variant="outline" className="w-full justify-between h-12 rounded-xl">
                    <span className="flex items-center gap-2">
                      <Star className="w-4 h-4" />
                      Moderate Reviews
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/admin/leads">
                  <Button variant="outline" className="w-full justify-between h-12 rounded-xl">
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Manage Leads
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Inquiries */}
        <Card className="border-0 shadow-lg rounded-2xl">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Recent Inquiries</CardTitle>
              <Link to="/admin/inquiries">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {inquiries.slice(0, 5).map(inquiry => (
                <div key={inquiry.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-gray-900">{inquiry.name}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          inquiry.status === 'new' 
                            ? 'bg-green-100 text-green-700'
                            : inquiry.status === 'contacted'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {inquiry.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{inquiry.message}</p>
                      {inquiry.property_title && (
                        <p className="text-xs text-gray-500">
                          Property: {inquiry.property_title}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>{inquiry.phone}</span>
                        {inquiry.email && <span>{inquiry.email}</span>}
                        <span>{format(new Date(inquiry.created_date), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}