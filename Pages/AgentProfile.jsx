import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Phone, Mail, Star, Award, ArrowLeft, Loader2, 
  Building2, MapPin, Languages, TrendingUp
} from 'lucide-react';
import { motion } from 'framer-motion';
import PropertyCard from '@/components/PropertyCard';
import ContactForm from '@/components/ContactForm';
import ReviewForm from '@/components/ReviewForm';

export default function AgentProfile() {
  const { id } = useParams();
  const agentId = id;

  const { data: agent, isLoading: agentLoading } = useQuery({
    queryKey: ['agent', agentId],
    queryFn: async () => {
      const agents = await apiClient.entities.Agent.filter({ id: agentId });
      return agents[0];
    },
    enabled: !!agentId
  });

  const { data: properties = [], isLoading: propertiesLoading } = useQuery({
    queryKey: ['agent-properties', agentId],
    queryFn: () => apiClient.entities.Property.filter({ agent_id: agentId }),
    enabled: !!agentId
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['agent-reviews', agentId],
    queryFn: () => apiClient.entities.Review.filter({ agent_id: agentId, status: 'approved' }),
    enabled: !!agentId
  });

  if (agentLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Building2 className="w-20 h-20 text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Agent Not Found</h2>
        <Link to={createPageUrl('Agents')}>
          <Button className="bg-amber-500 hover:bg-amber-600 text-white rounded-full">
            Browse Agents
          </Button>
        </Link>
      </div>
    );
  }

  const defaultPhoto = "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&q=80";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-4">
        <Link to={createPageUrl('Agents')}>
          <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Agents
          </Button>
        </Link>
      </div>

      {/* Agent Header */}
      <div className="bg-gradient-to-br from-[#1a365d] to-[#2a4a7d] py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative"
            >
              <div className="w-40 h-40 rounded-2xl overflow-hidden border-4 border-white shadow-2xl">
                <img
                  src={agent.photo || defaultPhoto}
                  alt={agent.full_name}
                  className="w-full h-full object-cover"
                />
              </div>
              {agent.featured && (
                <Badge className="absolute -top-2 -right-2 bg-amber-500 text-white border-0 shadow-lg">
                  <Award className="w-3 h-3 mr-1" />
                  Featured
                </Badge>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1 text-center md:text-left"
            >
              <h1 className="text-4xl font-bold text-white mb-3">{agent.full_name}</h1>
              <p className="text-amber-400 text-xl font-medium mb-4">{agent.specialization}</p>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i < Math.floor(agent.rating || 5) ? 'text-amber-400 fill-amber-400' : 'text-gray-400'}`}
                    />
                  ))}
                  <span className="text-white ml-2">({agent.rating || 5}.0)</span>
                </div>
                
                {agent.experience_years && (
                  <Badge variant="secondary" className="bg-white/20 text-white border-0">
                    {agent.experience_years} Years Experience
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap justify-center md:justify-start gap-3">
                <Button
                  className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl"
                  onClick={() => window.location.href = `tel:${agent.phone}`}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  {agent.phone}
                </Button>
                <Button
                  variant="outline"
                  className="bg-white/10 border-white/30 text-white hover:bg-white/20 rounded-xl"
                  onClick={() => window.location.href = `mailto:${agent.email}`}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Email Agent
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <Card className="border-0 shadow-lg rounded-2xl">
              <CardHeader>
                <CardTitle>About {agent.full_name.split(' ')[0]}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {agent.bio || 'No biography available.'}
                </p>
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card className="border-0 shadow-lg rounded-2xl">
              <CardHeader>
                <CardTitle>Client Reviews ({reviews.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No reviews yet</p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map(review => (
                      <div key={review.id} className="border-b last:border-0 pb-4 last:pb-0">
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
              </CardContent>
            </Card>

            {/* Properties */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Listed Properties ({properties.length})
              </h2>
              
              {propertiesLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                </div>
              ) : properties.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {properties.map((property, i) => (
                    <PropertyCard key={property.id} property={property} index={i} />
                  ))}
                </div>
              ) : (
                <Card className="border-0 shadow-md rounded-2xl">
                  <CardContent className="py-12 text-center">
                    <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No properties listed yet</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Stats */}
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-6 text-white">
                <h3 className="font-semibold text-lg mb-4">Statistics</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      <span>Properties Sold</span>
                    </div>
                    <span className="text-2xl font-bold">{agent.properties_sold || 0}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-5 h-5" />
                      <span>Active Listings</span>
                    </div>
                    <span className="text-2xl font-bold">{properties.length}</span>
                  </div>
                  
                  {agent.experience_years && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5" />
                        <span>Experience</span>
                      </div>
                      <span className="text-2xl font-bold">{agent.experience_years}y</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Languages */}
            {agent.languages?.length > 0 && (
              <Card className="border-0 shadow-md rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Languages className="w-5 h-5 text-amber-500" />
                    Languages
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {agent.languages.map((lang, i) => (
                      <Badge key={i} variant="secondary">{lang}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Contact Form */}
            <Card className="border-0 shadow-md rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg">Contact {agent.full_name.split(' ')[0]}</CardTitle>
              </CardHeader>
              <CardContent>
                <ContactForm agentId={agent.id} agentName={agent.full_name} />
              </CardContent>
            </Card>

            {/* Review Form */}
            <Card className="border-0 shadow-md rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg">Leave a Review</CardTitle>
              </CardHeader>
              <CardContent>
                <ReviewForm agentId={agent.id} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}