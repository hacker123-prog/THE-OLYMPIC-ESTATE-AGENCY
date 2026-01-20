import React from 'react';
import { useComparison } from '@/components/ComparisonContext';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, X, MapPin, Bed, Bath, Maximize, 
  CheckCircle, XCircle, Building2 
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function CompareProperties() {
  const { selectedProperties, removeFromComparison, clearComparison } = useComparison();
  const navigate = useNavigate();

  const formatPrice = (price) => {
    if (price >= 10000000) return `${(price / 10000000).toFixed(2)} Crore`;
    if (price >= 100000) return `${(price / 100000).toFixed(2)} Lac`;
    return price?.toLocaleString();
  };

  if (selectedProperties.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Building2 className="w-20 h-20 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">No Properties to Compare</h2>
          <p className="text-gray-500 mb-6">Add properties to comparison to see them side-by-side</p>
          <Link to={createPageUrl('Properties')}>
            <Button className="bg-amber-500 hover:bg-amber-600 text-white rounded-full px-8">
              Browse Properties
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const allAmenities = [...new Set(selectedProperties.flatMap(p => p.amenities || []))];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate(createPageUrl('Properties'))}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Properties
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">
              Compare Properties ({selectedProperties.length})
            </h1>
          </div>
          <Button
            variant="outline"
            onClick={clearComparison}
            className="rounded-full"
          >
            Clear All
          </Button>
        </div>

        {/* Comparison Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="p-4 text-left font-semibold text-gray-700 bg-gray-50 sticky left-0 z-10">
                    Feature
                  </th>
                  {selectedProperties.map((property) => (
                    <th key={property.id} className="p-4 min-w-[280px]">
                      <div className="relative">
                        <button
                          onClick={() => removeFromComparison(property.id)}
                          className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors z-10"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <img
                          src={property.images?.[0] || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&q=80'}
                          alt={property.title}
                          className="w-full h-48 object-cover rounded-xl mb-3"
                        />
                        <Link 
                          to={createPageUrl(`PropertyDetails?id=${property.id}`)}
                          className="text-left hover:text-amber-600 transition-colors"
                        >
                          <h3 className="font-semibold text-gray-900 mb-1">{property.title}</h3>
                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {property.location}
                          </p>
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Price */}
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-700 bg-gray-50 sticky left-0">Price</td>
                  {selectedProperties.map((property) => (
                    <td key={property.id} className="p-4">
                      <div className="text-2xl font-bold text-amber-600">
                        PKR {formatPrice(property.price)}
                      </div>
                      <Badge className={property.listing_type === 'sale' ? 'bg-amber-500' : 'bg-emerald-500'}>
                        For {property.listing_type === 'sale' ? 'Sale' : 'Rent'}
                      </Badge>
                    </td>
                  ))}
                </tr>

                {/* Property Type */}
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-700 bg-gray-50 sticky left-0">Property Type</td>
                  {selectedProperties.map((property) => (
                    <td key={property.id} className="p-4 capitalize">{property.property_type}</td>
                  ))}
                </tr>

                {/* Bedrooms */}
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-700 bg-gray-50 sticky left-0">
                    <div className="flex items-center gap-2">
                      <Bed className="w-4 h-4" />
                      Bedrooms
                    </div>
                  </td>
                  {selectedProperties.map((property) => (
                    <td key={property.id} className="p-4">
                      {property.bedrooms || 'N/A'}
                    </td>
                  ))}
                </tr>

                {/* Bathrooms */}
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-700 bg-gray-50 sticky left-0">
                    <div className="flex items-center gap-2">
                      <Bath className="w-4 h-4" />
                      Bathrooms
                    </div>
                  </td>
                  {selectedProperties.map((property) => (
                    <td key={property.id} className="p-4">
                      {property.bathrooms || 'N/A'}
                    </td>
                  ))}
                </tr>

                {/* Area */}
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-700 bg-gray-50 sticky left-0">
                    <div className="flex items-center gap-2">
                      <Maximize className="w-4 h-4" />
                      Area
                    </div>
                  </td>
                  {selectedProperties.map((property) => (
                    <td key={property.id} className="p-4">
                      {property.area_sqyd ? `${property.area_sqyd} Sq. Yards` : 
                       property.area_sqft ? `${property.area_sqft} Sq. Ft` : 'N/A'}
                    </td>
                  ))}
                </tr>

                {/* Status */}
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-700 bg-gray-50 sticky left-0">Status</td>
                  {selectedProperties.map((property) => (
                    <td key={property.id} className="p-4">
                      <Badge variant="outline" className="capitalize">
                        {property.status}
                      </Badge>
                    </td>
                  ))}
                </tr>

                {/* Amenities */}
                {allAmenities.length > 0 && (
                  <>
                    <tr className="bg-gray-100">
                      <td colSpan={selectedProperties.length + 1} className="p-4 font-semibold text-gray-700">
                        Amenities & Features
                      </td>
                    </tr>
                    {allAmenities.map((amenity) => (
                      <tr key={amenity} className="border-b hover:bg-gray-50">
                        <td className="p-4 text-gray-700 bg-gray-50 sticky left-0 text-sm">
                          {amenity}
                        </td>
                        {selectedProperties.map((property) => (
                          <td key={property.id} className="p-4 text-center">
                            {property.amenities?.includes(amenity) ? (
                              <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                            ) : (
                              <XCircle className="w-5 h-5 text-gray-300 mx-auto" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </>
                )}

                {/* Actions */}
                <tr>
                  <td className="p-4 bg-gray-50 sticky left-0"></td>
                  {selectedProperties.map((property) => (
                    <td key={property.id} className="p-4">
                      <Link to={createPageUrl(`PropertyDetails?id=${property.id}`)}>
                        <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-xl">
                          View Details
                        </Button>
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}