import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { remoteClient } from '@/api/remoteClient';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, X, Star, Award, Languages, TrendingUp, Building2, Phone, Mail, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CompareAgents() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialIds = urlParams.get('agents')?.split(',').filter(Boolean) || [];
  const [selectedAgentIds, setSelectedAgentIds] = useState(initialIds);

  const { data: allAgents = [] } = useQuery({
    queryKey: ['agents-list'],
    queryFn: () => base44.entities.Agent.list('-featured', 100)
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['all-properties'],
    queryFn: () => base44.entities.Property.list()
  });

  const selectedAgents = allAgents.filter(a => selectedAgentIds.includes(a.id));

  const addAgent = (agentId) => {
    if (selectedAgentIds.length < 4 && !selectedAgentIds.includes(agentId)) {
      setSelectedAgentIds([...selectedAgentIds, agentId]);
    }
  };

  const removeAgent = (agentId) => {
    setSelectedAgentIds(selectedAgentIds.filter(id => id !== agentId));
  };

  const getAgentProperties = (agentId) => properties.filter(p => p.agent_id === agentId).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#1a365d] py-12">
        <div className="container mx-auto px-4">
          <Link to={createPageUrl('Agents')}>
            <Button variant="ghost" className="text-white hover:text-amber-400 mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Agents
            </Button>
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">Compare Agents</h1>
          <p className="text-gray-300">Compare agent expertise, ratings, and performance side-by-side</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {selectedAgents.length === 0 ? (
          <Card className="border-0 shadow-lg rounded-2xl text-center py-12">
            <Users className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Agents Selected</h3>
            <p className="text-gray-600 mb-6">Select agents below to start comparing</p>
          </Card>
        ) : (
          <div className="overflow-x-auto mb-8">
            <table className="w-full bg-white rounded-2xl shadow-lg overflow-hidden">
              <thead className="bg-[#1a365d] text-white">
                <tr>
                  <th className="p-4 text-left sticky left-0 bg-[#1a365d] z-10">Comparison</th>
                  {selectedAgents.map(agent => (
                    <th key={agent.id} className="p-4 min-w-[250px]">
                      <div className="flex flex-col items-center gap-3">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeAgent(agent.id)}
                          className="absolute top-2 right-2 text-white hover:text-red-400"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                        <img
                          src={agent.photo || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200'}
                          alt={agent.full_name}
                          className="w-20 h-20 rounded-full object-cover border-4 border-white"
                        />
                        <div>
                          <h3 className="font-bold">{agent.full_name}</h3>
                          <p className="text-sm text-amber-400">{agent.specialization}</p>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr className="hover:bg-gray-50">
                  <td className="p-4 font-semibold sticky left-0 bg-white">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-500" />
                      Rating
                    </div>
                  </td>
                  {selectedAgents.map(agent => (
                    <td key={agent.id} className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-5 h-5 ${i < Math.floor(agent.rating || 5) ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{agent.rating || 5}.0 / 5.0</p>
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-gray-50">
                  <td className="p-4 font-semibold sticky left-0 bg-white">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-500" />
                      Experience
                    </div>
                  </td>
                  {selectedAgents.map(agent => (
                    <td key={agent.id} className="p-4 text-center">
                      <p className="text-2xl font-bold text-[#1a365d]">{agent.experience_years || 0}</p>
                      <p className="text-sm text-gray-600">years</p>
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-gray-50">
                  <td className="p-4 font-semibold sticky left-0 bg-white">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-amber-500" />
                      Properties Sold
                    </div>
                  </td>
                  {selectedAgents.map(agent => (
                    <td key={agent.id} className="p-4 text-center">
                      <p className="text-2xl font-bold text-green-600">{agent.properties_sold || 0}+</p>
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-gray-50">
                  <td className="p-4 font-semibold sticky left-0 bg-white">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-amber-500" />
                      Active Listings
                    </div>
                  </td>
                  {selectedAgents.map(agent => (
                    <td key={agent.id} className="p-4 text-center">
                      <p className="text-2xl font-bold text-blue-600">{getAgentProperties(agent.id)}</p>
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-gray-50">
                  <td className="p-4 font-semibold sticky left-0 bg-white">
                    <div className="flex items-center gap-2">
                      <Languages className="w-4 h-4 text-amber-500" />
                      Languages
                    </div>
                  </td>
                  {selectedAgents.map(agent => (
                    <td key={agent.id} className="p-4">
                      <div className="flex flex-wrap gap-1 justify-center">
                        {agent.languages?.map((lang, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">{lang}</Badge>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-gray-50">
                  <td className="p-4 font-semibold sticky left-0 bg-white">Contact</td>
                  {selectedAgents.map(agent => (
                    <td key={agent.id} className="p-4">
                      <div className="space-y-2">
                        <a href={`tel:${agent.phone}`} className="flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-[#1a365d]">
                          <Phone className="w-4 h-4" />
                          {agent.phone}
                        </a>
                        <a href={`mailto:${agent.email}`} className="flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-[#1a365d]">
                          <Mail className="w-4 h-4" />
                          Email
                        </a>
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-semibold sticky left-0 bg-white">Actions</td>
                  {selectedAgents.map(agent => (
                    <td key={agent.id} className="p-4">
                      <Link to={createPageUrl(`AgentProfile?id=${agent.id}`)}>
                        <Button className="w-full bg-[#1a365d] hover:bg-[#1a365d]/90">
                          View Profile
                        </Button>
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {selectedAgents.length < 4 && (
          <Card className="border-0 shadow-lg rounded-2xl">
            <CardHeader>
              <CardTitle>Add Agent to Compare ({selectedAgents.length}/4)</CardTitle>
            </CardHeader>
            <CardContent>
              <Select onValueChange={addAgent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an agent to add" />
                </SelectTrigger>
                <SelectContent>
                  {allAgents
                    .filter(a => !selectedAgentIds.includes(a.id))
                    .map(agent => (
                      <SelectItem key={agent.id} value={agent.id}>
                        {agent.full_name} - {agent.specialization}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}