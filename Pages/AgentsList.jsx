import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, Phone, Mail, Star, Building2, Award, 
  Search, Filter, Loader2, User, Briefcase, Languages
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function AgentsList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [sortBy, setSortBy] = useState('experience');

  const { data: agents = [], isLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: () => apiClient.entities.Agent.list()
  });

  const specializations = [...new Set(agents.map(agent => agent.specialization).filter(Boolean))];

  // DHA locations from your website
  const dhaLocations = [
    "DHA Phase 1", "DHA Phase 2", "DHA Phase 2 Extension", "DHA Phase 3", "DHA Phase 4",
    "DHA Phase 5", "DHA Phase 6", "DHA Phase 7", "DHA Phase 7 Extension", "DHA Phase 8",
    "DHA City Karachi", "Creek Vista", "Emaar Crescent Bay", "Defence View",
    "Bukhari Commercial", "Khayaban-e-Shahbaz", "Saba Commercial", "Badar Commercial",
    "Ittehad Commercial", "Zamzama Commercial", "Sehar Commercial", "Tauheed Commercial"
  ];

  // Get agent properties to determine their service areas
  const { data: allProperties = [] } = useQuery({
    queryKey: ['properties-for-agent-areas'],
    queryFn: () => apiClient.entities.Property.list()
  });

  // Map agents to their service areas based on properties they handle
  const agentServiceAreas = React.useMemo(() => {
    const areas = {};
    agents.forEach(agent => {
      const agentProperties = allProperties.filter(prop => prop.agent_id === agent.id);
      areas[agent.id] = [...new Set(agentProperties.map(prop => prop.location).filter(Boolean))];
    });
    return areas;
  }, [agents, allProperties]);

  const filteredAgents = agents.filter(agent => {
    const matchesSearch = agent.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         agent.bio?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialization = specializationFilter === 'all' || 
                                 agent.specialization === specializationFilter;
    const matchesLocation = locationFilter === 'all' || 
                           (agentServiceAreas[agent.id]?.includes(locationFilter) || false);
    
    return matchesSearch && matchesSpecialization && matchesLocation;
  });

  const sortedAgents = [...filteredAgents].sort((a, b) => {
    switch(sortBy) {
      case 'experience':
        return (b.experience_years || 0) - (a.experience_years || 0);
      case 'properties':
        return (b.properties_sold || 0) - (a.properties_sold || 0);
      case 'name':
        return (a.full_name || '').localeCompare(b.full_name || '');
      default:
        return 0;
    }
  });

  const defaultAvatar = "https://ui-avatars.com/api/?name=Agent&background=1a365d&color=fff";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1a365d] py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Find Your Real Estate Agent
            </h1>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              Connect with experienced real estate professionals in DHA Karachi
            </p>
          </motion.div>
        </div>
      </div>

      {/* Filters */}
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search agents by name or bio..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11"
              />
            </div>
            
            <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Filter by Specialization" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Specializations</SelectItem>
                {specializations.map(spec => (
                  <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Filter by Area" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Areas</SelectItem>
                {dhaLocations.map(location => (
                  <SelectItem key={location} value={location}>{location}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="experience">Most Experienced</SelectItem>
                <SelectItem value="properties">Most Properties Sold</SelectItem>
                <SelectItem value="name">Name (A-Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {isLoading ? 'Loading...' : `${sortedAgents.length} Agents Found`}
          </h2>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center py-20">
            <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
          </div>
        )}

        {/* Agents Grid */}
        {!isLoading && sortedAgents.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {sortedAgents.map((agent, index) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="group overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-500 rounded-2xl">
                  <CardContent className="p-0">
                    {/* Agent Header */}
                    <div className="relative">
                      <div className="h-32 bg-gradient-to-r from-[#1a365d] to-[#2a4a7d]"></div>
                      <div className="absolute top-16 left-1/2 -translate-x-1/2">
                        <img
                          src={agent.photo || defaultAvatar}
                          alt={agent.full_name}
                          className="w-24 h-24 rounded-full border-4 border-white object-cover shadow-lg"
                        />
                      </div>
                    </div>

                    {/* Agent Info */}
                    <div className="pt-14 pb-6 px-6 text-center">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{agent.full_name}</h3>
                      <p className="text-amber-600 font-medium mb-3">{agent.specialization}</p>
                      
                      <div className="flex justify-center items-center gap-4 text-sm text-gray-600 mb-4">
                        <div className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          <span>{agent.experience_years || 0} years</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          <span>{agent.properties_sold || 0} sold</span>
                        </div>
                      </div>

                      <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                        {agent.bio || 'Experienced real estate professional dedicated to helping clients find their perfect property.'}
                      </p>

                      <div className="flex flex-wrap gap-2 justify-center mb-4">
                        {agent.languages && agent.languages.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            <Languages className="w-3 h-3 mr-1" />
                            {agent.languages.slice(0, 2).join(', ')}
                          </Badge>
                        )}
                        {agent.experience_years >= 10 && (
                          <Badge className="bg-amber-500 text-white text-xs">
                            <Award className="w-3 h-3 mr-1" />
                            Expert
                          </Badge>
                        )}
                        {agentServiceAreas[agent.id]?.length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            <MapPin className="w-3 h-3 mr-1" />
                            {agentServiceAreas[agent.id].length} Areas
                          </Badge>
                        )}
                      </div>

                      {/* Service Areas */}
                      {agentServiceAreas[agent.id]?.length > 0 && (
                        <div className="mb-4">
                          <p className="text-xs text-gray-500 mb-2">Service Areas:</p>
                          <div className="flex flex-wrap gap-1 justify-center">
                            {agentServiceAreas[agent.id].slice(0, 3).map((area, idx) => (
                              <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                {area}
                              </span>
                            ))}
                            {agentServiceAreas[agent.id].length > 3 && (
                              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                +{agentServiceAreas[agent.id].length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Contact Info */}
                      <div className="space-y-2 text-sm text-gray-600 mb-6">
                        {agent.phone && (
                          <div className="flex items-center justify-center gap-2">
                            <Phone className="w-4 h-4" />
                            <span>{agent.phone}</span>
                          </div>
                        )}
                        {agent.email && (
                          <div className="flex items-center justify-center gap-2">
                            <Mail className="w-4 h-4" />
                            <span className="text-xs">{agent.email}</span>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        <Link to={`/agent/${agent.id}`}>
                          <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-full">
                            View Profile
                          </Button>
                        </Link>
                        <Button variant="outline" className="w-full border-amber-500 text-amber-600 hover:bg-amber-50 rounded-full">
                          Contact Agent
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* No Results */}
        {!isLoading && sortedAgents.length === 0 && (
          <div className="text-center py-20">
            <User className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-700 mb-2">No Agents Found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search or filters</p>
            <Button 
              onClick={() => {
                setSearchTerm('');
                setSpecializationFilter('all');
                setLocationFilter('all');
              }}
              className="bg-amber-500 hover:bg-amber-600 text-white rounded-full"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
