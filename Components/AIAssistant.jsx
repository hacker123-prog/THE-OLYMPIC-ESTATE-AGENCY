import React, { useState, useEffect, useRef } from 'react';
import { apiClient } from '@/api/apiClient';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Send, Loader2, X, Home, MessageSquare, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function AIAssistant({ currentProperty = null }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const quickActions = currentProperty ? [
    { icon: MessageSquare, label: 'Draft Inquiry', prompt: `Help me write a professional inquiry message for this property: ${currentProperty.title} in ${currentProperty.location}. Price: PKR ${currentProperty.price?.toLocaleString()}. Include my interest and ask for viewing details.` },
    { icon: Home, label: 'Similar Properties', prompt: `Based on this property (${currentProperty.title}, ${currentProperty.property_type} in ${currentProperty.location}, ${currentProperty.bedrooms} beds, PKR ${currentProperty.price?.toLocaleString()}), what similar properties would you recommend in DHA Karachi?` },
    { icon: Search, label: 'Area Info', prompt: `Tell me about ${currentProperty.location} in DHA Karachi. What are the key features, amenities, and why is it a good location?` }
  ] : [
    { icon: Search, label: 'Find Properties', prompt: 'I\'m looking for a property in DHA Karachi. Can you help me understand what areas and property types might suit my needs?' },
    { icon: Home, label: 'DHA Guide', prompt: 'Can you give me an overview of DHA Karachi - the different phases, popular areas, and what makes each special?' },
    { icon: MessageSquare, label: 'Investment Tips', prompt: 'What should I consider when investing in real estate in DHA Karachi? What are the current market trends?' }
  ];

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    const userMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Fetch recent properties for context
      const recentProperties = await apiClient.entities.Property.list('-created_date', 10);
      
      let contextPrompt = `You are a helpful real estate assistant for "The Olympic Estate" agency specializing in DHA Karachi properties.

DHA Karachi Overview:
- Defence Housing Authority (DHA) is Karachi's most prestigious residential area
- Major phases: Phase 1-8, each with unique characteristics
- Popular commercial areas: Bukhari, Zamzama, Saba, Badar, Ittehad, Sehar, Tauheed
- Key streets: Khayaban-e-Ittehad, Khayaban-e-Shahbaz, Khayaban-e-Hafiz, Khayaban-e-Bahria, Khayaban-e-Shamsheer, 26th Street, Abdul Sattar Edhi Avenue
- Premium projects: Creek Vista, Emaar Crescent Bay

Current Properties in Database (sample):
${recentProperties.slice(0, 5).map(p => `- ${p.title} in ${p.location}: ${p.property_type}, ${p.bedrooms || 'N/A'} beds, PKR ${p.price?.toLocaleString()}, ${p.listing_type === 'sale' ? 'For Sale' : 'For Rent'}`).join('\n')}

`;

      if (currentProperty) {
        contextPrompt += `\nUser is currently viewing:
Property: ${currentProperty.title}
Location: ${currentProperty.location}
Type: ${currentProperty.property_type}
Price: PKR ${currentProperty.price?.toLocaleString()}
Bedrooms: ${currentProperty.bedrooms || 'N/A'}
Bathrooms: ${currentProperty.bathrooms || 'N/A'}
Area: ${currentProperty.area_sqyd ? currentProperty.area_sqyd + ' sq. yards' : 'N/A'}
Status: ${currentProperty.status}
Amenities: ${currentProperty.amenities?.join(', ') || 'N/A'}
Description: ${currentProperty.description || 'N/A'}

`;
      }

      contextPrompt += `User Question: ${text}

Provide helpful, concise, and professional advice. If recommending properties, be specific about locations and price ranges based on the database. If drafting messages, make them professional yet friendly.`;

      const response = await apiClient.ai.chat(contextPrompt);

      const aiMessage = { role: 'assistant', content: response };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      toast.error('Failed to get AI response. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (prompt) => {
    sendMessage(prompt);
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: "spring" }}
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-6 z-40 w-14 h-14 bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-full shadow-xl hover:shadow-2xl transition-all flex items-center justify-center group"
      >
        <div className="absolute inset-0 bg-purple-400 rounded-full animate-ping opacity-20" />
        <Sparkles className="w-6 h-6 group-hover:scale-110 transition-transform" />
      </motion.button>

      {/* Chat Sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col">
          <SheetHeader className="p-6 border-b bg-gradient-to-r from-purple-600 to-purple-700 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <SheetTitle className="text-white">AI Assistant</SheetTitle>
                  <p className="text-xs text-purple-100">Your DHA property expert</p>
                </div>
              </div>
            </div>
          </SheetHeader>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  How can I help you today?
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  Ask me about properties, areas, or get help drafting messages
                </p>

                {/* Quick Actions */}
                <div className="grid gap-3">
                  {quickActions.map((action, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickAction(action.prompt)}
                      className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-left"
                    >
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <action.icon className="w-5 h-5 text-purple-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 rounded-2xl px-4 py-3">
                      <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          {/* Input */}
          <div className="p-4 border-t bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                disabled={loading}
                className="flex-1 h-12 rounded-xl"
              />
              <Button
                type="submit"
                disabled={loading || !input.trim()}
                className="h-12 px-6 bg-purple-600 hover:bg-purple-700 rounded-xl"
              >
                <Send className="w-5 h-5" />
              </Button>
            </form>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}