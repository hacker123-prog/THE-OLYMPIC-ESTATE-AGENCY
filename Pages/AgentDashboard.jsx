import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Eye, TrendingUp, Star, Building2, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AgentDashboard() {
  const navigate = useNavigate();
  const [currentAgent, setCurrentAgent] = React.useState(null);

  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await apiClient.auth.me();
        const agents = await apiClient.entities.Agent.filter({ email: user.email });
        if (agents.length === 0) {
          setCurrentAgent('not_found');
          return;
        }
        setCurrentAgent(agents[0]);
      } catch (e) {
        setCurrentAgent('not_authenticated');
      }
    };
    checkAuth();
  }, [navigate]);

  const { data: inquiries = [] } = useQuery({
    queryKey: ['agent-inquiries', currentAgent?.id],
    queryFn: () => apiClient.entities.Inquiry.filter({ agent_id: currentAgent.id }),
    enabled: !!currentAgent
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['agent-properties', currentAgent?.id],
    queryFn: () => apiClient.entities.Property.filter({ agent_id: currentAgent.id }),
    enabled: !!currentAgent
  });

  if (!currentAgent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (currentAgent === 'not_authenticated') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Building2 className="w-20 h-20 text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Authentication Required</h2>
        <p className="text-gray-500 mb-6">Please login to access the agent dashboard</p>
      </div>
    );
  }

  if (currentAgent === 'not_found') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Building2 className="w-20 h-20 text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Agent Profile Not Found</h2>
        <p className="text-gray-500 mb-6">Your account is not registered as an agent</p>
      </div>
    );
  }

  const newInquiries = inquiries.filter(i => i.status === 'new').length;
  const contactedInquiries = inquiries.filter(i => i.status === 'contacted').length;
  const closedInquiries = inquiries.filter(i => i.status === 'closed').length;
  const conversionRate = inquiries.length > 0 ? ((closedInquiries / inquiries.length) * 100).toFixed(1) : 0;

  const metrics = [
    { label: 'Total Inquiries', value: inquiries.length, icon: MessageSquare, color: 'bg-blue-500' },
    { label: 'Active Properties', value: properties.length, icon: Building2, color: 'bg-green-500' },
    { label: 'Conversion Rate', value: `${conversionRate}%`, icon: TrendingUp, color: 'bg-amber-500' },
    { label: 'Rating', value: currentAgent.rating, icon: Star, color: 'bg-purple-500' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#1a365d] to-[#2a4a7d] py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-6">
            <img
              src={currentAgent.photo || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200'}
              alt={currentAgent.full_name}
              className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg"
            />
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{currentAgent.full_name}</h1>
              <p className="text-amber-400 text-lg">{currentAgent.specialization}</p>
              <div className="flex items-center gap-4 mt-2">
                <Badge className="bg-white/20 text-white border-0">
                  {currentAgent.experience_years} Years Experience
                </Badge>
                <Badge className="bg-white/20 text-white border-0">
                  {currentAgent.properties_sold}+ Properties Sold
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {metrics.map((metric, i) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 ${metric.color} rounded-xl flex items-center justify-center`}>
                      <metric.icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{metric.value}</p>
                  </div>
                  <p className="text-gray-600">{metric.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Inquiry Status Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                  <span className="font-medium text-gray-900">New Inquiries</span>
                  <span className="text-2xl font-bold text-blue-600">{newInquiries}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl">
                  <span className="font-medium text-gray-900">In Contact</span>
                  <span className="text-2xl font-bold text-amber-600">{contactedInquiries}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                  <span className="font-medium text-gray-900">Closed Deals</span>
                  <span className="text-2xl font-bold text-green-600">{closedInquiries}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Recent Inquiries</CardTitle>
            </CardHeader>
            <CardContent>
              {inquiries.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No inquiries yet</p>
              ) : (
                <div className="space-y-4">
                  {inquiries.slice(0, 5).map(inquiry => (
                    <div key={inquiry.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{inquiry.name}</p>
                        <p className="text-sm text-gray-500">{inquiry.property_title || 'General Inquiry'}</p>
                      </div>
                      <Badge className={
                        inquiry.status === 'new' ? 'bg-blue-100 text-blue-800' :
                        inquiry.status === 'contacted' ? 'bg-amber-100 text-amber-800' :
                        'bg-green-100 text-green-800'
                      }>
                        {inquiry.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}