import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, Home, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';

const DHA_LOCATIONS = [
  "DHA Phase 1", "DHA Phase 2", "DHA Phase 2 Extension", "DHA Phase 3",
  "DHA Phase 4", "DHA Phase 5", "DHA Phase 6", "DHA Phase 7",
  "DHA Phase 7 Extension", "DHA Phase 8", "DHA City Karachi",
  "Creek Vista", "Emaar Crescent Bay", "Defence View",
  "Bukhari Commercial", "Khayaban-e-Shahbaz", "Saba Commercial",
  "Badar Commercial", "Ittehad Commercial", "Zamzama Commercial",
  "Khayaban-e-Ittehad", "Khayaban-e-Hafiz", "Khayaban-e-Bahria",
  "Khayaban-e-Shamsheer", "26th Street", "Abdul Sattar Edhi Avenue"
];

export default function HeroSection() {
  const navigate = useNavigate();
  const [listingType, setListingType] = useState('sale');
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (listingType) params.set('listing', listingType);
    if (location) params.set('location', location);
    if (propertyType) params.set('type', propertyType);
    navigate(createPageUrl(`Properties?${params.toString()}`));
  };

  return (
    <div className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1920&q=80"
          alt="Luxury Home"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a365d]/95 via-[#1a365d]/80 to-[#1a365d]/60" />
      </div>

      {/* Floating Elements */}
      <motion.div
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 right-20 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl"
      />
      <motion.div
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-20 left-20 w-96 h-96 bg-white/5 rounded-full blur-3xl"
      />

      <div className="relative z-10 container mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Logo/Brand */}
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <span className="text-amber-400 text-lg font-semibold tracking-widest uppercase">The Olympic Estate</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Find Your Dream Home
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200">
              in DHA Karachi
            </span>
          </h1>

          <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
            Discover premium properties in Defence Housing Authority, Karachi's most prestigious residential area
          </p>
        </motion.div>

        {/* Search Box */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-5xl mx-auto"
        >
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-3 border border-white/20">
            <div className="bg-white rounded-2xl p-4 shadow-2xl">
              {/* Toggle Buttons */}
              <div className="flex gap-2 mb-4">
                <Button
                  onClick={() => setListingType('sale')}
                  className={`rounded-full px-6 ${listingType === 'sale' 
                    ? 'bg-[#1a365d] text-white hover:bg-[#1a365d]/90' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  Buy
                </Button>
                <Button
                  onClick={() => setListingType('rent')}
                  className={`rounded-full px-6 ${listingType === 'rent' 
                    ? 'bg-[#1a365d] text-white hover:bg-[#1a365d]/90' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  Rent
                </Button>
              </div>

              {/* Search Fields */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger className="h-14 border-gray-200 rounded-xl text-left">
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-amber-500" />
                        <SelectValue placeholder="Select Location" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      {DHA_LOCATIONS.map(loc => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Select value={propertyType} onValueChange={setPropertyType}>
                  <SelectTrigger className="h-14 border-gray-200 rounded-xl text-left">
                    <div className="flex items-center gap-3">
                      <Home className="w-5 h-5 text-amber-500" />
                      <SelectValue placeholder="Property Type" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="house">House</SelectItem>
                    <SelectItem value="apartment">Apartment</SelectItem>
                    <SelectItem value="plot">Plot</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="penthouse">Penthouse</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  onClick={handleSearch}
                  className="h-14 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-lg font-semibold shadow-lg shadow-amber-500/30"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Search
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-wrap justify-center gap-8 md:gap-16 mt-16"
        >
          {[
            { value: '500+', label: 'Premium Properties' },
            { value: '20+', label: 'DHA Locations' },
            { value: '1000+', label: 'Happy Clients' },
            { value: '15+', label: 'Years Experience' }
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-white mb-1">{stat.value}</p>
              <p className="text-gray-400 text-sm">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}