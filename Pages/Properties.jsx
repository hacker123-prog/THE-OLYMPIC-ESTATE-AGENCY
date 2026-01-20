import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import { Button } from "@/components/ui/button";
import { Loader2, Building2 } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';

export default function Properties() {
  const [searchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('-created_date');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const propertiesPerPage = 12;
  
  const locationFilter = searchParams.get('location');

  const { data: allProperties = [], isLoading, error } = useQuery({
    queryKey: ['properties', locationFilter],
    queryFn: async () => {
      try {
        if (locationFilter) {
          return await apiClient.entities.Property.filter({ location: locationFilter });
        }
        return await apiClient.entities.Property.list();
      } catch (err) {
        console.error('Error fetching properties:', err);
        return [];
      }
    }
  });

  const sortedProperties = [...allProperties].sort((a, b) => {
    switch(sortBy) {
      case '-price': return b.price - a.price;
      case 'price': return a.price - b.price;
      default: return new Date(b.created_date) - new Date(a.created_date);
    }
  });

  const totalPages = Math.ceil(sortedProperties.length / propertiesPerPage);
  const startIndex = (currentPage - 1) * propertiesPerPage;
  const currentProperties = sortedProperties.slice(startIndex, startIndex + propertiesPerPage);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#1a365d] py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold text-white mb-4">
            {locationFilter ? `Properties in ${locationFilter}` : 'Find Your Property'}
          </h1>
          <p className="text-gray-300">
            {locationFilter ? `Browse properties in ${locationFilter}` : 'Browse premium properties in DHA Karachi'}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex justify-between mb-8">
          <h2 className="text-2xl font-bold">{isLoading ? 'Loading...' : `${sortedProperties.length} Properties Found`}</h2>
        </div>

        {isLoading && (
          <div className="flex justify-center py-20">
            <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
          </div>
        )}

        {!isLoading && sortedProperties.length === 0 && (
          <div className="text-center py-20">
            <Building2 className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-2">No Properties Found</h3>
          </div>
        )}

        {!isLoading && sortedProperties.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8">
              {currentProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-12">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <Button 
                    key={page} 
                    onClick={() => setCurrentPage(page)} 
                    className={currentPage === page ? 'bg-[#1a365d] text-white' : 'bg-white text-gray-900'}
                  >
                    {page}
                  </Button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}