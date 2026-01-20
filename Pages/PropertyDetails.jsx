import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  MapPin, Bed, Bath, Maximize, Calendar, Phone, Share2, Heart,
  ChevronLeft, ChevronRight, X, Home, Building2, CheckCircle,
  Loader2, ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import ContactForm from '@/components/ContactForm';
import AIAssistant from '@/components/AIAssistant';
import MortgageCalculator from '@/components/MortgageCalculator';
import SimilarProperties from '@/components/SimilarProperties';
import RecentlyViewed from '@/components/RecentlyViewed';
import ReviewForm from '@/components/ReviewForm';

export default function PropertyDetails() {
  const { id } = useParams();
  const propertyId = id;
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', propertyId],
    queryFn: async () => {
      const properties = await apiClient.entities.Property.filter({ id: propertyId });
      return properties[0];
    },
    enabled: !!propertyId
  });

  const { data: agent } = useQuery({
    queryKey: ['property-agent', property?.agent_id],
    queryFn: async () => {
      if (!property?.agent_id) return null;
      const agents = await apiClient.entities.Agent.filter({ id: property.agent_id });
      return agents[0];
    },
    enabled: !!property?.agent_id
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['property-reviews', propertyId],
    queryFn: () => apiClient.entities.Review.filter({ property_id: propertyId, status: 'approved' }),
    enabled: !!propertyId
  });

  React.useEffect(() => {
    if (property) {
      const recent = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
      const updated = [property.id, ...recent.filter(id => id !== property.id)].slice(0, 10);
      localStorage.setItem('recentlyViewed', JSON.stringify(updated));
    }
  }, [property]);

  const formatPrice = (price) => {
    if (price >= 10000000) return `${(price / 10000000).toFixed(2)} Crore`;
    if (price >= 100000) return `${(price / 100000).toFixed(2)} Lac`;
    return price.toLocaleString();
  };

  const defaultImages = [
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80"
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Building2 className="w-20 h-20 text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Property Not Found</h2>
        <p className="text-gray-500 mb-6">The property you're looking for doesn't exist.</p>
        <Link to={createPageUrl('Properties')}>
          <Button className="bg-amber-500 hover:bg-amber-600 text-white rounded-full">
            Browse Properties
          </Button>
        </Link>
      </div>
    );
  }

  const images = property.images?.length > 0 ? property.images : defaultImages;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-4">
        <Link to={createPageUrl('Properties')}>
          <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Properties
          </Button>
        </Link>
      </div>

      {/* Image Gallery */}
      <div className="container mx-auto px-4 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <div 
              className="relative aspect-[16/10] rounded-2xl overflow-hidden cursor-pointer group"
              onClick={() => setLightboxOpen(true)}
            >
              <img
                src={images[currentImageIndex]}
                alt={property.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              
              {images.length > 1 && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => prev === 0 ? images.length - 1 : prev - 1); }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => prev === images.length - 1 ? 0 : prev + 1); }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
                {currentImageIndex + 1} / {images.length}
              </div>
            </div>
          </div>

          <div className="hidden lg:grid grid-rows-2 gap-4">
            {images.slice(1, 3).map((img, i) => (
              <div
                key={i}
                className="relative rounded-2xl overflow-hidden cursor-pointer group"
                onClick={() => { setCurrentImageIndex(i + 1); setLightboxOpen(true); }}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 pb-20">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge className={`${property.listing_type === 'sale' ? 'bg-amber-500' : 'bg-emerald-500'} text-white border-0 px-4 py-1`}>
                  For {property.listing_type === 'sale' ? 'Sale' : 'Rent'}
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {property.property_type}
                </Badge>
                {property.featured && (
                  <Badge className="bg-[#1a365d] text-white border-0">Featured</Badge>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {property.title}
              </h1>

              <div className="flex items-center text-gray-600 mb-6">
                <MapPin className="w-5 h-5 mr-2 text-amber-500" />
                <span className="text-lg">{property.location}</span>
              </div>

              <div className="flex flex-wrap gap-6 text-gray-700">
                {property.bedrooms && (
                  <div className="flex items-center gap-2">
                    <Bed className="w-5 h-5 text-amber-500" />
                    <span>{property.bedrooms} Bedrooms</span>
                  </div>
                )}
                {property.bathrooms && (
                  <div className="flex items-center gap-2">
                    <Bath className="w-5 h-5 text-amber-500" />
                    <span>{property.bathrooms} Bathrooms</span>
                  </div>
                )}
                {(property.area_sqft || property.area_sqyd) && (
                  <div className="flex items-center gap-2">
                    <Maximize className="w-5 h-5 text-amber-500" />
                    <span>
                      {property.area_sqyd ? `${property.area_sqyd} Sq. Yards` : `${property.area_sqft} Sq. Ft`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview" className="bg-white rounded-2xl shadow-md">
              <TabsList className="w-full justify-start border-b rounded-none p-0 h-auto bg-transparent">
                <TabsTrigger value="overview" className="rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:text-amber-600 py-4 px-6">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="amenities" className="rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:text-amber-600 py-4 px-6">
                  Amenities
                </TabsTrigger>
                {(property.video_url || property.virtual_tour) && (
                  <TabsTrigger value="media" className="rounded-none border-b-2 border-transparent data-[state=active]:border-amber-500 data-[state=active]:text-amber-600 py-4 px-6">
                    Video & Tour
                  </TabsTrigger>
                )}
              </TabsList>

              <TabsContent value="overview" className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Description</h3>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {property.description || 'No description available for this property.'}
                </p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                  {[
                    { label: 'Property Type', value: property.property_type, icon: Home },
                    { label: 'Bedrooms', value: property.bedrooms || '-', icon: Bed },
                    { label: 'Bathrooms', value: property.bathrooms || '-', icon: Bath },
                    { label: 'Area', value: property.area_sqyd ? `${property.area_sqyd} Sq.Yd` : '-', icon: Maximize }
                  ].map((item, i) => (
                    <div key={i} className="bg-gray-50 rounded-xl p-4 text-center">
                      <item.icon className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">{item.label}</p>
                      <p className="font-semibold text-gray-900 capitalize">{item.value}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="amenities" className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Amenities & Features</h3>
                {property.amenities?.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {property.amenities.map((amenity, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-gray-700">{amenity}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No amenities listed for this property.</p>
                )}

                <div className="mt-8 pt-8 border-t">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Property Reviews ({reviews.length})</h3>
                  {reviews.length === 0 ? (
                    <p className="text-gray-500">No reviews yet. Be the first to review!</p>
                  ) : (
                    <div className="space-y-4 mb-6">
                      {reviews.map(review => (
                        <div key={review.id} className="bg-gray-50 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />
                              ))}
                            </div>
                            <span className="font-semibold text-gray-900">{review.reviewer_name}</span>
                          </div>
                          <p className="text-gray-600">{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              {(property.video_url || property.virtual_tour) && (
                <TabsContent value="media" className="p-6">
                  <div className="space-y-8">
                    {property.video_url && (
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-4">Video Tour</h3>
                        <div className="aspect-video rounded-xl overflow-hidden bg-gray-100">
                          <iframe
                            src={property.video_url}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      </div>
                    )}

                    {property.virtual_tour && (
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-4">360° Virtual Tour</h3>
                        <div className="aspect-video rounded-xl overflow-hidden bg-gray-100">
                          <iframe
                            src={property.virtual_tour}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
              )}
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Agent Card */}
            {agent && (
              <Card className="border-0 shadow-lg rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-lg">Listed By</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 mb-4">
                    <img
                      src={agent.photo || `https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80`}
                      alt={agent.full_name}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900">{agent.full_name}</h4>
                      <p className="text-sm text-amber-600">{agent.specialization}</p>
                    </div>
                  </div>
                  <Link to={createPageUrl(`AgentProfile?id=${agent.id}`)}>
                    <Button variant="outline" className="w-full rounded-xl">
                      View Agent Profile
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Price Card */}
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-[#1a365d] to-[#2a4a7d] p-6 text-white">
                <p className="text-sm opacity-80 mb-1">Price</p>
                <p className="text-3xl font-bold">
                  PKR {formatPrice(property.price)}
                  {property.listing_type === 'rent' && <span className="text-lg font-normal opacity-80">/month</span>}
                </p>
              </div>
              <CardContent className="p-6 space-y-4">
                <Dialog open={inquiryOpen} onOpenChange={setInquiryOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full h-14 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-lg font-semibold shadow-lg shadow-amber-500/30">
                      <Phone className="w-5 h-5 mr-2" />
                      Contact Agent
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Send Inquiry</DialogTitle>
                    </DialogHeader>
                    <ContactForm 
                      propertyId={property.id}
                      propertyTitle={property.title}
                      agentId={agent?.id}
                      agentName={agent?.full_name}
                      onSuccess={() => setInquiryOpen(false)}
                    />
                  </DialogContent>
                </Dialog>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1 h-12 rounded-xl">
                    <Heart className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                  <Button variant="outline" className="flex-1 h-12 rounded-xl">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Mortgage Calculator */}
            <MortgageCalculator propertyPrice={property.price} />

            {/* Contact Card */}
            <Card className="border-0 shadow-md rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg">Quick Inquiry</CardTitle>
              </CardHeader>
              <CardContent>
                <ContactForm 
                  propertyId={property.id}
                  propertyTitle={property.title}
                  agentId={agent?.id}
                  agentName={agent?.full_name}
                />
              </CardContent>
            </Card>

            {/* Review Form */}
            <Card className="border-0 shadow-md rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg">Leave a Review</CardTitle>
              </CardHeader>
              <CardContent>
                <ReviewForm propertyId={property.id} />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recently Viewed */}
        <div className="mt-12">
          <RecentlyViewed />
        </div>
      </div>

      {/* Similar Properties */}
      <SimilarProperties currentProperty={property} />

      {/* AI Assistant with property context */}
      <AIAssistant currentProperty={property} />

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20"
            >
              <X className="w-6 h-6" />
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => prev === 0 ? images.length - 1 : prev - 1); }}
              className="absolute left-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <img
              src={images[currentImageIndex]}
              alt=""
              className="max-w-[90vw] max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />

            <button
              onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => prev === images.length - 1 ? 0 : prev + 1); }}
              className="absolute right-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <div className="absolute bottom-4 flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(i); }}
                  className={`w-2 h-2 rounded-full transition-colors ${i === currentImageIndex ? 'bg-white' : 'bg-white/40'}`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}