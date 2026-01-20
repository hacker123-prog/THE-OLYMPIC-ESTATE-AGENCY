import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { remoteClient } from '@/api/remoteClient';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Plus, Search, Loader2, Calendar, MessageSquare } from 'lucide-react';
import ClientForm from '@/components/crm/ClientForm';
import ClientDetails from '@/components/crm/ClientDetails';
import FollowUpList from '@/components/crm/FollowUpList';

export default function AgentCRM() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentAgent, setCurrentAgent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [showClientForm, setShowClientForm] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);

  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await base44.auth.me();
        const agents = await base44.entities.Agent.filter({ email: user.email });
        if (agents.length === 0) {
          navigate(createPageUrl('Home'));
          return;
        }
        setCurrentAgent(agents[0]);
      } catch (e) {
        navigate(createPageUrl('Home'));
      }
    };
    checkAuth();
  }, [navigate]);

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ['agent-clients', currentAgent?.id],
    queryFn: () => base44.entities.Client.filter({ assigned_agent_id: currentAgent.id }),
    enabled: !!currentAgent
  });

  const { data: followUps = [] } = useQuery({
    queryKey: ['agent-followups', currentAgent?.id],
    queryFn: () => base44.entities.FollowUp.filter({ agent_id: currentAgent.id, status: 'pending' }),
    enabled: !!currentAgent
  });

  if (!currentAgent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
      </div>
    );
  }

  const allTags = [...new Set(clients.flatMap(c => c.tags || []))];

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          client.phone?.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
    const matchesType = typeFilter === 'all' || client.client_type === typeFilter;
    const matchesTag = tagFilter === 'all' || (client.tags || []).includes(tagFilter);
    return matchesSearch && matchesStatus && matchesType && matchesTag;
  });

  const stats = {
    total: clients.length,
    leads: clients.filter(c => c.status === 'lead').length,
    active: clients.filter(c => c.status === 'active').length,
    closed: clients.filter(c => c.status === 'closed').length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#1a365d] to-[#2a4a7d] py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Client Management</h1>
              <p className="text-gray-300">Manage your clients and track interactions</p>
            </div>
            <Button 
              onClick={() => { setSelectedClient(null); setShowClientForm(true); }}
              className="bg-amber-500 hover:bg-amber-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Client
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Clients', value: stats.total, color: 'bg-blue-500' },
            { label: 'Leads', value: stats.leads, color: 'bg-amber-500' },
            { label: 'Active', value: stats.active, color: 'bg-green-500' },
            { label: 'Closed', value: stats.closed, color: 'bg-purple-500' }
          ].map((stat, i) => (
            <Card key={i} className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="clients" className="space-y-6">
          <TabsList>
            <TabsTrigger value="clients">Clients</TabsTrigger>
            <TabsTrigger value="followups">
              Follow-ups 
              {followUps.length > 0 && (
                <Badge className="ml-2 bg-amber-500">{followUps.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="clients" className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="Search clients..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-4 py-2 border rounded-lg"
                    >
                      <option value="all">All Status</option>
                      <option value="lead">Leads</option>
                      <option value="active">Active</option>
                      <option value="closed">Closed</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    <select
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                      className="px-4 py-2 border rounded-lg"
                    >
                      <option value="all">All Types</option>
                      <option value="buyer">Buyers</option>
                      <option value="seller">Sellers</option>
                      <option value="renter">Renters</option>
                    </select>
                    <select
                      value={tagFilter}
                      onChange={(e) => setTagFilter(e.target.value)}
                      className="px-4 py-2 border rounded-lg"
                    >
                      <option value="all">All Tags</option>
                      {allTags.map(tag => (
                        <option key={tag} value={tag}>{tag}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                  </div>
                ) : filteredClients.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No clients found</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredClients.map(client => (
                      <div
                        key={client.id}
                        onClick={() => setSelectedClient(client)}
                        className="p-4 border rounded-xl hover:shadow-md transition-shadow cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{client.full_name}</h3>
                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                              <span>{client.phone}</span>
                              {client.email && <span>{client.email}</span>}
                            </div>
                            {client.tags?.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {client.tags.map((tag, i) => (
                                  <Badge key={i} variant="outline" className="text-xs bg-purple-50 text-purple-700">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={
                              client.client_type === 'buyer' ? 'bg-blue-100 text-blue-800' :
                              client.client_type === 'seller' ? 'bg-green-100 text-green-800' :
                              'bg-purple-100 text-purple-800'
                            }>
                              {client.client_type}
                            </Badge>
                            <Badge className={
                              client.status === 'lead' ? 'bg-amber-100 text-amber-800' :
                              client.status === 'active' ? 'bg-green-100 text-green-800' :
                              client.status === 'closed' ? 'bg-gray-100 text-gray-800' :
                              'bg-red-100 text-red-800'
                            }>
                              {client.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="followups">
            <FollowUpList 
              followUps={followUps} 
              agentId={currentAgent.id}
              clients={clients}
            />
          </TabsContent>
        </Tabs>
      </div>

      {showClientForm && (
        <ClientForm
          agent={currentAgent}
          client={selectedClient}
          onClose={() => { setShowClientForm(false); setSelectedClient(null); }}
        />
      )}

      {selectedClient && !showClientForm && (
        <ClientDetails
          client={selectedClient}
          agent={currentAgent}
          onClose={() => setSelectedClient(null)}
          onEdit={() => setShowClientForm(true)}
        />
      )}
    </div>
  );
}