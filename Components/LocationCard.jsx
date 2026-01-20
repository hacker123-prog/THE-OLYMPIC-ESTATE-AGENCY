import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MapPin, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LocationCard({ location, image, propertyCount, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link to={createPageUrl(`Properties?location=${encodeURIComponent(location)}`)}>
        <div className="group relative h-72 rounded-2xl overflow-hidden cursor-pointer">
          <img
            src={image}
            alt={location}
            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          
          <div className="absolute inset-0 flex flex-col justify-end p-6">
            <div className="flex items-center gap-2 text-amber-400 mb-2">
              <MapPin className="w-4 h-4" />
              <span className="text-sm font-medium">{propertyCount} Properties</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">{location}</h3>
            <div className="flex items-center text-white/80 group-hover:text-amber-400 transition-colors">
              <span className="text-sm font-medium">View Properties</span>
              <ArrowRight className="w-4 h-4 ml-2 transform group-hover:translate-x-2 transition-transform" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}