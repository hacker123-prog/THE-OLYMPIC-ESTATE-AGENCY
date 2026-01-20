import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { Clock } from 'lucide-react';
import PropertyCard from './PropertyCard';

export default function RecentlyViewed() {
  const recentIds = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');

  const { data: properties = [] } = useQuery({
    queryKey: ['recently-viewed', recentIds],
    queryFn: async () => {
      if (recentIds.length === 0) return [];
      const props = await apiClient.entities.Property.list();
      return props.filter(p => recentIds.includes(p.id)).slice(0, 4);
    },
    enabled: recentIds.length > 0
  });

  if (properties.length === 0) return null;

  return (
    <section className="py-12">
      <div className="flex items-center gap-2 mb-6">
        <Clock className="w-6 h-6 text-amber-500" />
        <h2 className="text-2xl font-bold text-gray-900">Recently Viewed</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {properties.map((property, i) => (
          <PropertyCard key={property.id} property={property} index={i} />
        ))}
      </div>
    </section>
  );
}