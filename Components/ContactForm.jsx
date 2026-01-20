import React, { useState } from 'react';
import { apiClient } from '@/api/apiClient';
import { useQuery } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Send, Loader2, Phone, Mail, User } from 'lucide-react';

export default function ContactForm({ propertyId, propertyTitle, agentId, agentName, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: propertyTitle ? `I'm interested in ${propertyTitle}` : '',
    agent_id: agentId || ''
  });
  const [loading, setLoading] = useState(false);

  const { data: agents = [] } = useQuery({
    queryKey: ['agents-list'],
    queryFn: () => apiClient.entities.Agent.list('-featured', 100),
    enabled: !agentId
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const selectedAgent = formData.agent_id && agents.find(a => a.id === formData.agent_id);

    await apiClient.entities.Inquiry.create({
      ...formData,
      property_id: propertyId,
      property_title: propertyTitle,
      agent_name: agentName || selectedAgent?.full_name || ''
    });

    toast.success('Your inquiry has been sent! We will contact you soon.');
    setFormData({ name: '', email: '', phone: '', message: '', agent_id: agentId || '' });
    setLoading(false);
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Your Name"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          required
          className="pl-12 h-14 rounded-xl border-gray-200 focus:border-amber-500 focus:ring-amber-500"
        />
      </div>

      <div className="relative">
        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          type="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={(e) => setFormData({...formData, email: e.target.value})}
          className="pl-12 h-14 rounded-xl border-gray-200 focus:border-amber-500 focus:ring-amber-500"
        />
      </div>

      <div className="relative">
        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Phone Number"
          value={formData.phone}
          onChange={(e) => setFormData({...formData, phone: e.target.value})}
          required
          className="pl-12 h-14 rounded-xl border-gray-200 focus:border-amber-500 focus:ring-amber-500"
        />
      </div>

      <Textarea
        placeholder="Your Message"
        value={formData.message}
        onChange={(e) => setFormData({...formData, message: e.target.value})}
        required
        className="min-h-[120px] rounded-xl border-gray-200 focus:border-amber-500 focus:ring-amber-500 resize-none"
      />

      {!agentId && agents.length > 0 && (
        <Select 
          value={formData.agent_id} 
          onValueChange={(value) => setFormData({...formData, agent_id: value})}
        >
          <SelectTrigger className="h-12">
            <SelectValue placeholder="Select an agent (optional)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Any Agent</SelectItem>
            {agents.map(agent => (
              <SelectItem key={agent.id} value={agent.id}>
                {agent.full_name} - {agent.specialization}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Button 
        type="submit" 
        disabled={loading}
        className="w-full h-14 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-lg font-semibold shadow-lg shadow-amber-500/30"
      >
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <>
            <Send className="w-5 h-5 mr-2" />
            Send Inquiry
          </>
        )}
      </Button>
    </form>
  );
}