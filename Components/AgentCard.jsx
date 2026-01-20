import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Phone, Mail, Star, Award } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AgentCard({ agent, index = 0 }) {
  const defaultPhotos = [
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80",
    "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80"
  ];
  const defaultPhoto = defaultPhotos[index % defaultPhotos.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Card className="overflow-hidden bg-white border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-2xl group">
        <div className="relative">
          <div className="aspect-[4/5] overflow-hidden">
            <img
              src={agent.photo || defaultPhoto}
              alt={agent.full_name}
              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {agent.featured && (
            <Badge className="absolute top-4 left-4 bg-amber-500 text-white border-0 px-3 py-1">
              <Award className="w-3 h-3 mr-1" />
              Featured Agent
            </Badge>
          )}

          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < Math.floor(agent.rating || 5) ? 'text-amber-400 fill-amber-400' : 'text-gray-400'}`}
                />
              ))}
              <span className="text-white text-sm ml-1">({agent.rating || 5}.0)</span>
            </div>
          </div>
        </div>

        <CardContent className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            {agent.full_name}
          </h3>
          
          <p className="text-amber-600 font-medium mb-3">{agent.specialization}</p>

          {agent.bio && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{agent.bio}</p>
          )}

          <div className="space-y-2 mb-4">
            {agent.experience_years && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Award className="w-4 h-4 text-amber-500" />
                <span>{agent.experience_years} years experience</span>
              </div>
            )}
            {agent.properties_sold > 0 && (
              <div className="text-sm text-gray-600">
                <strong className="text-[#1a365d]">{agent.properties_sold}+</strong> properties sold
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <Link to={createPageUrl(`CompareAgents?agents=${agent.id}`)} className="flex-1">
              <Button variant="outline" className="w-full rounded-xl text-sm">
                Compare
              </Button>
            </Link>
            <Link to={createPageUrl(`AgentProfile?id=${agent.id}`)} className="flex-1">
              <Button className="w-full bg-[#1a365d] hover:bg-[#1a365d]/90 text-white rounded-xl text-sm">
                View Profile
              </Button>
            </Link>
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl"
              onClick={() => window.location.href = `tel:${agent.phone}`}
            >
              <Phone className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl"
              onClick={() => window.location.href = `mailto:${agent.email}`}
            >
              <Mail className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}