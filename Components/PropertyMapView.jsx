import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Badge } from "@/components/ui/badge";
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// DHA Karachi approximate coordinates
const DHA_COORDS = {
  'DHA Phase 1': [24.8251, 67.0310],
  'DHA Phase 2': [24.8175, 67.0410],
  'DHA Phase 2 Extension': [24.8150, 67.0450],
  'DHA Phase 3': [24.8100, 67.0510],
  'DHA Phase 4': [24.8050, 67.0610],
  'DHA Phase 5': [24.8005, 67.0710],
  'DHA Phase 6': [24.8102, 67.0810],
  'DHA Phase 7': [24.8200, 67.0910],
  'DHA Phase 7 Extension': [24.8250, 67.0950],
  'DHA Phase 8': [24.8300, 67.1010],
  'DHA City Karachi': [24.8700, 67.1510],
  'Creek Vista': [24.8050, 67.0750],
  'Emaar Crescent Bay': [24.8080, 67.0770],
  'Defence View': [24.8120, 67.0790],
};

export default function PropertyMapView({ properties }) {
  const propertiesWithCoords = properties.map(prop => ({
    ...prop,
    coords: DHA_COORDS[prop.location] || [24.8152, 67.0808]
  }));

  const formatPrice = (price) => {
    if (price >= 10000000) return `${(price / 10000000).toFixed(2)} Cr`;
    if (price >= 100000) return `${(price / 100000).toFixed(2)} Lac`;
    return price.toLocaleString();
  };

  return (
    <MapContainer
      center={[24.8152, 67.0808]}
      zoom={12}
      style={{ height: '600px', width: '100%' }}
      className="rounded-2xl overflow-hidden shadow-lg"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {propertiesWithCoords.map(property => (
        <Marker key={property.id} position={property.coords}>
          <Popup>
            <div className="p-2 min-w-[200px]">
              <img
                src={property.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400'}
                alt={property.title}
                className="w-full h-32 object-cover rounded-lg mb-2"
              />
              <h3 className="font-semibold text-gray-900 mb-1">{property.title}</h3>
              <p className="text-sm text-gray-600 mb-2">{property.location}</p>
              <div className="flex items-center justify-between mb-2">
                <Badge className={property.listing_type === 'sale' ? 'bg-amber-500' : 'bg-emerald-500'}>
                  For {property.listing_type}
                </Badge>
                <span className="font-bold text-[#1a365d]">PKR {formatPrice(property.price)}</span>
              </div>
              <Link to={createPageUrl(`PropertyDetails?id=${property.id}`)}>
                <button className="w-full bg-[#1a365d] text-white py-2 rounded-lg text-sm hover:bg-[#1a365d]/90">
                  View Details
                </button>
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}