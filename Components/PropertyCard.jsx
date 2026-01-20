import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, Bed, Bath, Maximize, Heart, Scale } from 'lucide-react';
import { motion } from 'framer-motion';
import { useComparison } from '@/components/ComparisonContext';

export default function PropertyCard({ property, index = 0 }) {
  const { addToComparison, removeFromComparison, isInComparison } = useComparison();
  const inComparison = isInComparison(property.id);

  const formatPrice = (price) => {
    if (price >= 10000000) {
      return `${(price / 10000000).toFixed(2)} Crore`;
    } else if (price >= 100000) {
      return `${(price / 100000).toFixed(2)} Lac`;
    }
    return price.toLocaleString();
  };

  const handleCompareClick = (e) => {
    e.preventDefault();
    if (inComparison) {
      removeFromComparison(property.id);
    } else {
      addToComparison(property);
    }
  };

  const defaultImage = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link to={`/property/${property.id}`}>
        <Card className="group overflow-hidden bg-white border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-2xl">
          <div className="relative overflow-hidden">
            <div className="aspect-[4/3] overflow-hidden">
              <img
                src={property.images?.[0] || defaultImage}
                alt={property.title}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            
            <div className="absolute top-4 left-4 flex gap-2">
              <Badge className={`${property.listing_type === 'sale' ? 'bg-amber-500' : 'bg-emerald-500'} text-white border-0 px-3 py-1 text-xs font-semibold uppercase tracking-wide`}>
                For {property.listing_type}
              </Badge>
              {property.featured && (
                <Badge className="bg-[#1a365d] text-white border-0 px-3 py-1 text-xs font-semibold">
                  Featured
                </Badge>
              )}
            </div>
            
            <div className="absolute top-4 right-4 flex gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCompareClick}
                className={`w-10 h-10 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                  inComparison 
                    ? 'bg-amber-500 hover:bg-amber-600 text-white' 
                    : 'bg-white/90 hover:bg-white text-gray-600'
                }`}
              >
                <Scale className="w-5 h-5" />
              </Button>
              <button className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white">
                <Heart className="w-5 h-5 text-gray-600 hover:text-red-500 transition-colors" />
              </button>
            </div>

            <div className="absolute bottom-4 left-4 right-4">
              <p className="text-white text-lg sm:text-2xl font-bold">
                PKR {formatPrice(property.price)}
                {property.listing_type === 'rent' && <span className="text-sm font-normal opacity-80">/month</span>}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 line-clamp-1 group-hover:text-[#1a365d] transition-colors">
              {property.title}
            </h3>
            
            <div className="flex items-center text-gray-500 mb-4">
              <MapPin className="w-4 h-4 mr-1 text-amber-500" />
              <span className="text-sm">{property.location}</span>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100 flex-wrap gap-2 sm:gap-4">
              {property.bedrooms && (
                <div className="flex items-center gap-1.5 text-gray-600">
                  <Bed className="w-4 h-4" />
                  <span className="text-sm">{property.bedrooms} Beds</span>
                </div>
              )}
              {property.bathrooms && (
                <div className="flex items-center gap-1.5 text-gray-600">
                  <Bath className="w-4 h-4" />
                  <span className="text-sm">{property.bathrooms} Baths</span>
                </div>
              )}
              {(property.area_sqft || property.area_sqyd) && (
                <div className="flex items-center gap-1.5 text-gray-600">
                  <Maximize className="w-4 h-4" />
                  <span className="text-sm">
                    {property.area_sqyd ? `${property.area_sqyd} Sq.Yd` : `${property.area_sqft} Sq.Ft`}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}