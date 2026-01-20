import React, { useState } from 'react';
import { apiClient } from '@/api/apiClient';
import { useQuery } from '@tanstack/react-query';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, Mail, FileText, Home, TrendingUp, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';

export default function AgentAIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('email');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  // Email drafting
  const [inquiryContext, setInquiryContext] = useState('');
  
  // Property description
  const [propertyFeatures, setPropertyFeatures] = useState('');
  
  // Property suggestions
  const [clientRequirements, setClientRequirements] = useState('');
  
  // Market insights
  const [location, setLocation] = useState('');

  const { data: properties = [] } = useQuery({
    queryKey: ['all-properties-ai'],
    queryFn: () => apiClient.entities.Property.list('-created_date', 50)
  });

  const handleDraftEmail = async () => {
    if (!inquiryContext) {
      toast.error('Please provide inquiry context');
      return;
    }
    
    setLoading(true);
    try {
      const response = await apiClient.integrations.Core.InvokeLLM({
        prompt: `You are a professional real estate agent. Draft a personalized, professional email response to this inquiry:

${inquiryContext}

The email should:
- Be warm and professional
- Address their specific concerns
- Offer to schedule a viewing or call
- Include your contact information placeholder
- Be concise but helpful

Format as a complete email with greeting and signature.`,
        add_context_from_internet: false
      });
      setResult(response);
    } catch (error) {
      toast.error('Failed to generate email');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDescription = async () => {
    if (!propertyFeatures) {
      toast.error('Please provide property features');
      return;
    }
    
    setLoading(true);
    try {
      const response = await apiClient.integrations.Core.InvokeLLM({
        prompt: `You are a professional real estate copywriter. Generate a compelling property description based on these features:

${propertyFeatures}

The description should:
- Be engaging and descriptive
- Highlight key selling points
- Use professional real estate language
- Be 150-200 words
- Include a call-to-action at the end

Do not include price or contact information.`,
        add_context_from_internet: false
      });
      setResult(response);
    } catch (error) {
      toast.error('Failed to generate description');
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestProperties = async () => {
    if (!clientRequirements) {
      toast.error('Please provide client requirements');
      return;
    }
    
    setLoading(true);
    try {
      const propertyList = properties.map(p => ({
        id: p.id,
        title: p.title,
        type: p.property_type,
        location: p.location,
        price: p.price,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        area: p.area_sqyd,
        listing_type: p.listing_type
      }));

      const response = await apiClient.integrations.Core.InvokeLLM({
        prompt: `You are a real estate agent. Based on these client requirements:

${clientRequirements}

Here are available properties:
${JSON.stringify(propertyList, null, 2)}

Recommend the top 3-5 most suitable properties and explain why each one matches their needs. Format as a clear, numbered list with brief explanations.`,
        add_context_from_internet: false
      });
      setResult(response);
    } catch (error) {
      toast.error('Failed to suggest properties');
    } finally {
      setLoading(false);
    }
  };

  const handleMarketInsights = async () => {
    if (!location) {
      toast.error('Please specify a location');
      return;
    }
    
    setLoading(true);
    try {
      const response = await apiClient.integrations.Core.InvokeLLM({
        prompt: `Provide comprehensive market insights for ${location} in DHA Karachi. Include:

1. Current market trends
2. Average property prices
3. Demand analysis
4. Investment potential
5. Popular property types
6. Future development prospects

Use current market knowledge and provide specific, actionable insights for real estate agents.`,
        add_context_from_internet: true
      });
      setResult(response);
    } catch (error) {
      toast.error('Failed to get market insights');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs = [
    { id: 'email', label: 'Draft Email', icon: Mail },
    { id: 'description', label: 'Property Description', icon: FileText },
    { id: 'suggest', label: 'Suggest Properties', icon: Home },
    { id: 'insights', label: 'Market Insights', icon: TrendingUp }
  ];

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          className="fixed bottom-24 right-6 h-14 px-6 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-full shadow-2xl z-40"
        >
          <Sparkles className="w-5 h-5 mr-2" />
          AI Assistant
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-600" />
            Agent AI Assistant
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Tabs */}
          <div className="flex gap-2 flex-wrap">
            {tabs.map(tab => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setActiveTab(tab.id); setResult(''); }}
                className={activeTab === tab.id ? 'bg-purple-600 hover:bg-purple-700' : ''}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Draft Email */}
          {activeTab === 'email' && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Draft Email Response</h3>
              <Textarea
                value={inquiryContext}
                onChange={(e) => setInquiryContext(e.target.value)}
                placeholder="Paste the inquiry or describe the context... 
Example: Client asking about a 3-bedroom house in Phase 6, budget 5 crore, needs parking"
                className="min-h-[150px] mb-4"
              />
              <Button 
                onClick={handleDraftEmail} 
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate Email'}
              </Button>
            </Card>
          )}

          {/* Property Description */}
          {activeTab === 'description' && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Generate Property Description</h3>
              <Textarea
                value={propertyFeatures}
                onChange={(e) => setPropertyFeatures(e.target.value)}
                placeholder="List property features...
Example: 4 bedroom house, DHA Phase 5, 500 sq yards, swimming pool, modern kitchen, marble flooring, backup generator"
                className="min-h-[150px] mb-4"
              />
              <Button 
                onClick={handleGenerateDescription} 
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate Description'}
              </Button>
            </Card>
          )}

          {/* Suggest Properties */}
          {activeTab === 'suggest' && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Suggest Properties to Client</h3>
              <Textarea
                value={clientRequirements}
                onChange={(e) => setClientRequirements(e.target.value)}
                placeholder="Describe client requirements...
Example: Looking for 3-bedroom apartment in Phase 6 or 8, budget 3-4 crore, needs parking and gym, for rent preferred"
                className="min-h-[150px] mb-4"
              />
              <Button 
                onClick={handleSuggestProperties} 
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Find Matching Properties'}
              </Button>
            </Card>
          )}

          {/* Market Insights */}
          {activeTab === 'insights' && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Market Insights</h3>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter location (e.g., DHA Phase 6, Creek Vista)"
                className="w-full px-4 py-2 border rounded-lg mb-4"
              />
              <Button 
                onClick={handleMarketInsights} 
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Get Market Insights'}
              </Button>
            </Card>
          )}

          {/* Results */}
          {result && (
            <Card className="p-4 bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Result</h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={copyToClipboard}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <div className="prose prose-sm max-w-none">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            </Card>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}