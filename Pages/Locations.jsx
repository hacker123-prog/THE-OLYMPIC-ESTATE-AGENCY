import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MapPin, Building2, ArrowRight, Home, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card } from "@/components/ui/card";

const DHA_LOCATIONS = [
  { name: "DHA Phase 1", image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80", description: "The original DHA phase, known for established infrastructure and prime location." },
  { name: "DHA Phase 2", image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80", description: "Well-developed residential area with excellent connectivity." },
  { name: "DHA Phase 2 Extension", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80", description: "Extension of Phase 2 with modern developments." },
  { name: "DHA Phase 3", image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80", description: "Premium residential area with wide roads and parks." },
  { name: "DHA Phase 4", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80", description: "Known for its peaceful environment and quality housing." },
  { name: "DHA Phase 5", image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80", description: "One of the most sought-after phases with premium properties." },
  { name: "DHA Phase 6", image: "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?w=800&q=80", description: "Largest phase featuring Zamzama and Khayaban-e-Shahbaz commercial areas." },
  { name: "DHA Phase 7", image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80", description: "Modern phase with state-of-the-art infrastructure." },
  { name: "DHA Phase 7 Extension", image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80", description: "Extension offering new development opportunities." },
  { name: "DHA Phase 8", image: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80", description: "Newest phase with contemporary living standards." },
  { name: "DHA City Karachi", image: "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=800&q=80", description: "Mega project on Super Highway with modern amenities." },
  { name: "Creek Vista", image: "https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=800&q=80", description: "Luxury high-rise apartments with stunning views." },
  { name: "Emaar Crescent Bay", image: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800&q=80", description: "Premium waterfront development by Emaar." },
  { name: "Defence View", image: "https://images.unsplash.com/photo-1600566752229-250ed79470f8?w=800&q=80", description: "Affordable housing adjacent to DHA." },
  { name: "Bukhari Commercial", image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80", description: "Major commercial hub in DHA Phase 6." },
  { name: "Khayaban-e-Shahbaz", image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&q=80", description: "Prime commercial and residential street." },
  { name: "Saba Commercial", image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=80", description: "Thriving commercial area in Phase 5." },
  { name: "Badar Commercial", image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80", description: "Commercial center with offices and retail." },
  { name: "Ittehad Commercial", image: "https://images.unsplash.com/photo-1497366412874-3415097a27e7?w=800&q=80", description: "Popular commercial area near Zamzama." },
  { name: "Zamzama Commercial", image: "https://images.unsplash.com/photo-1445991842772-097fea258e7b?w=800&q=80", description: "Karachi's most famous shopping and dining destination." },
  { name: "Sehar Commercial", image: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80", description: "Growing commercial area in Phase 7." },
  { name: "Tauheed Commercial", image: "https://images.unsplash.com/photo-1497366858526-0766cadbe8fa?w=800&q=80", description: "Commercial hub serving Phase 5." }
];

export default function Locations() {
  const { data: allProperties = [] } = useQuery({
    queryKey: ['properties-for-locations'],
    queryFn: () => apiClient.entities.Property.list()
  });

  const locationCounts = allProperties.reduce((acc, prop) => {
    acc[prop.location] = (acc[prop.location] || 0) + 1;
    return acc;
  }, {});

  const phases = DHA_LOCATIONS.filter(loc => loc.name.includes('Phase') || loc.name.includes('City'));
  const premium = DHA_LOCATIONS.filter(loc => ['Creek Vista', 'Emaar Crescent Bay', 'Defence View'].includes(loc.name));
  const commercial = DHA_LOCATIONS.filter(loc => loc.name.includes('Commercial') || loc.name.includes('Khayaban'));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1a365d] py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              DHA Locations
            </h1>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              Explore all phases and areas of Defence Housing Authority, Karachi
            </p>
          </motion.div>
        </div>
      </div>

      {/* Stats */}
      <div className="container mx-auto px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'DHA Phases', value: '11', icon: MapPin },
            { label: 'Commercial Areas', value: '10+', icon: Building2 },
            { label: 'Properties Listed', value: allProperties.length.toString(), icon: Home },
            { label: 'Premium Projects', value: '3', icon: TrendingUp }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-6 text-center border-0 shadow-lg rounded-2xl bg-white">
                <stat.icon className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <p className="text-3xl font-bold text-[#1a365d]">{stat.value}</p>
                <p className="text-gray-500 text-sm">{stat.label}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* DHA Phases */}
      <section className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10"
        >
          <h2 className="text-3xl font-bold text-[#1a365d] mb-2">DHA Phases</h2>
          <p className="text-gray-600">Main residential phases of Defence Housing Authority</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {phases.map((location, i) => (
            <motion.div
              key={location.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={createPageUrl(`Properties?location=${encodeURIComponent(location.name)}`)}>
                <Card className="group overflow-hidden border-0 shadow-md hover:shadow-xl transition-all rounded-2xl">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={location.image}
                      alt={location.name}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <h3 className="text-xl font-bold text-white">{location.name}</h3>
                      <div className="flex items-center text-amber-400 text-sm mt-1">
                        <Building2 className="w-4 h-4 mr-1" />
                        {locationCounts[location.name] || 0} Properties
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-gray-600 text-sm line-clamp-2">{location.description}</p>
                    <div className="flex items-center text-[#1a365d] font-medium mt-3 group-hover:text-amber-600 transition-colors">
                      View Properties
                      <ArrowRight className="w-4 h-4 ml-2 transform group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Premium Projects */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10"
          >
            <h2 className="text-3xl font-bold text-[#1a365d] mb-2">Premium Projects</h2>
            <p className="text-gray-600">Luxury developments and high-rise living</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {premium.map((location, i) => (
              <motion.div
                key={location.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link to={createPageUrl(`Properties?location=${encodeURIComponent(location.name)}`)}>
                  <div className="group relative h-80 rounded-2xl overflow-hidden">
                    <img
                      src={location.image}
                      alt={location.name}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="flex items-center text-amber-400 text-sm mb-2">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        Premium
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">{location.name}</h3>
                      <p className="text-gray-300 text-sm mb-3">{location.description}</p>
                      <div className="flex items-center text-white font-medium group-hover:text-amber-400 transition-colors">
                        Explore
                        <ArrowRight className="w-4 h-4 ml-2 transform group-hover:translate-x-2 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Commercial Areas */}
      <section className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10"
        >
          <h2 className="text-3xl font-bold text-[#1a365d] mb-2">Commercial Areas</h2>
          <p className="text-gray-600">Business districts and commercial hubs</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {commercial.map((location, i) => (
            <motion.div
              key={location.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={createPageUrl(`Properties?location=${encodeURIComponent(location.name)}`)}>
                <Card className="p-5 border-0 shadow-md hover:shadow-lg transition-all rounded-xl group hover:-translate-y-1">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-amber-500 transition-colors">
                      <Building2 className="w-6 h-6 text-amber-600 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-amber-600 transition-colors">
                        {location.name}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {locationCounts[location.name] || 0} Properties
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}