import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AgentRegistration() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    photo: '',
    bio: '',
    specialization: 'Residential Sales',
    experience_years: 0,
    languages: [],
    properties_sold: 0
  });

  React.useEffect(() => {
    const checkUser = async () => {
      try {
        const user = await apiClient.auth.me();
        setCurrentUser(user);
        setFormData(prev => ({
          ...prev,
          full_name: user.full_name || '',
          email: user.email || ''
        }));

        // Check if already an agent
        const existingAgent = await apiClient.entities.Agent.filter({ email: user.email });
        if (existingAgent.length > 0) {
          toast.info('You are already registered as an agent');
          navigate(createPageUrl('AgentDashboard'));
          return;
        }
        setLoading(false);
      } catch (e) {
        apiClient.auth.redirectToLogin(window.location.pathname);
      }
    };
    checkUser();
  }, [navigate]);

  const createAgent = useMutation({
    mutationFn: (data) => apiClient.entities.Agent.create(data),
    onSuccess: () => {
      toast.success('Registration successful! Welcome aboard!');
      navigate(createPageUrl('AgentDashboard'));
    }
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const result = await apiClient.integrations.Core.UploadFile({ file });
      setFormData(prev => ({ ...prev, photo: result.file_url }));
      toast.success('Photo uploaded');
    } catch (error) {
      toast.error('Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleLanguageToggle = (lang) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter(l => l !== lang)
        : [...prev.languages, lang]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createAgent.mutate(formData);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
      </div>
    );
  }

  const commonLanguages = ['English', 'Urdu', 'Sindhi', 'Punjabi', 'Arabic'];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <Card className="border-0 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-[#1a365d] to-[#2a4a7d] text-white">
            <CardTitle className="text-2xl">Agent Registration</CardTitle>
            <p className="text-gray-200 text-sm mt-2">
              Complete your profile to start receiving leads and managing clients
            </p>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Profile Photo */}
              <div className="flex flex-col items-center gap-4">
                {formData.photo ? (
                  <div className="relative">
                    <img
                      src={formData.photo}
                      alt="Profile"
                      className="w-32 h-32 rounded-full object-cover border-4 border-amber-500"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-green-500 text-white rounded-full p-2">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                  </div>
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center">
                    <Upload className="w-8 h-8 text-gray-400" />
                  </div>
                )}
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <Button type="button" variant="outline" disabled={uploadingPhoto} asChild>
                    <span>
                      {uploadingPhoto ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
                      Upload Photo *
                    </span>
                  </Button>
                </label>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Full Name *</label>
                  <Input
                    required
                    value={formData.full_name}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email *</label>
                  <Input
                    required
                    type="email"
                    value={formData.email}
                    disabled
                    className="bg-gray-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Phone Number *</label>
                <Input
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="+92 XXX XXXXXXX"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Specialization *</label>
                  <Select value={formData.specialization} onValueChange={(v) => setFormData({...formData, specialization: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Residential Sales">Residential Sales</SelectItem>
                      <SelectItem value="Luxury Properties">Luxury Properties</SelectItem>
                      <SelectItem value="Commercial Properties">Commercial Properties</SelectItem>
                      <SelectItem value="Rental Properties">Rental Properties</SelectItem>
                      <SelectItem value="Investment Properties">Investment Properties</SelectItem>
                      <SelectItem value="Plot Deals">Plot Deals</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Years of Experience *</label>
                  <Input
                    required
                    type="number"
                    min="0"
                    value={formData.experience_years}
                    onChange={(e) => setFormData({...formData, experience_years: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Properties Sold</label>
                <Input
                  type="number"
                  min="0"
                  value={formData.properties_sold}
                  onChange={(e) => setFormData({...formData, properties_sold: parseInt(e.target.value) || 0})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Languages Spoken *</label>
                <div className="flex flex-wrap gap-2">
                  {commonLanguages.map(lang => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleLanguageToggle(lang)}
                      className={`px-4 py-2 rounded-full text-sm transition-colors ${
                        formData.languages.includes(lang)
                          ? 'bg-amber-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Professional Bio *</label>
                <Textarea
                  required
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  placeholder="Tell us about your experience, expertise, and what makes you a great agent..."
                  className="min-h-[120px]"
                />
              </div>

              <Button 
                type="submit" 
                disabled={createAgent.isPending || !formData.photo}
                className="w-full h-12 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-lg"
              >
                {createAgent.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Complete Registration'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}