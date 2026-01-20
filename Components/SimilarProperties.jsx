import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { Sparkles } from 'lucide-react';
import PropertyCard from './PropertyCard';

export default function SimilarProperties({ currentProperty }) {
  const { data: properties = [] } = useQuery({
    queryKey: ['similar-properties', currentProperty.id],
    queryFn: async () => {
      const allProps = await apiClient.entities.Property.list();
      return allProps
        .filter(p => 
          p.id !== currentProperty.id &&
          (p.location === currentProperty.location || p.property_type === currentProperty.property_type)
        )
        .slice(0, 4);
    }
  });

  if (properties.length === 0) return null;

  return (
    <section className="py-12 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="w-6 h-6 text-amber-500" />
          <h2 className="text-2xl font-bold text-gray-900">Similar Properties</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {properties.map((property, i) => (
            <PropertyCard key={property.id} property={property} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}