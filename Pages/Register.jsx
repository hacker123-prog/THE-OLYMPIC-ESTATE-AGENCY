import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, CheckCircle, Building2, User } from 'lucide-react';
import { toast } from 'sonner';

export default function Register() {
  const navigate = useNavigate();
  const [registrationType, setRegistrationType] = useState('user');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    photo: '',
    bio: '',
    specialization: 'Residential Sales',
    experience_years: 0,
    languages: [],
    properties_sold: 0
  });

  useEffect(() => {
    const checkAuth = async () => {
      // Only check auth if there's actually a token
      const token = localStorage.getItem('authToken');
      if (!token) {
        return; // No token, stay on register page
      }
      
      try {
        const user = await apiClient.auth.me();
        if (user) {
          // User is actually authenticated, redirect to home
          navigate(createPageUrl('Home'));
        }
      } catch (e) {
        // Token is invalid, clear it and stay on register page
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
      }
    };
    checkAuth();
  }, [navigate]);

  const registerMutation = useMutation({
    mutationFn: async (data) => {
      // First, redirect to Base44 login/register
      // This will create the user account
      toast.info('Redirecting to registration...');
      apiClient.auth.redirectToLogin(createPageUrl('Home'));
    }
  });

  const createAgent = useMutation({
    mutationFn: async (data) => {
      // First create user account, then agent profile
      try {
        // Simulate user creation (in real app, call user creation API)
        const userData = {
          email: data.email,
          password: data.password,
          full_name: data.full_name,
          phone: data.phone,
          role: 'agent'
        };
        
        // For now, simulate successful user creation
        localStorage.setItem('authToken', 'demo-agent-token');
        localStorage.setItem('currentUser', JSON.stringify(userData));
        
        // Then create agent profile
        const agentData = {
          ...data,
          user_id: 'agent_user_id', // Would come from user creation
          created_date: Date.now()
        };
        
        await apiClient.entities.Agent.create(agentData);
        toast.success('Agent registration successful!');
        navigate(createPageUrl('AgentDashboard'));
      } catch (error) {
        throw error;
      }
    }
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      // For now, just create a placeholder URL
      // In a real app, you'd upload to a service like Cloudinary
      const placeholderUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.full_name)}&background=eab308&color=fff`;
      setFormData(prev => ({ ...prev, photo: placeholderUrl }));
      toast.success('Photo placeholder created');
    } catch (error) {
      toast.error('Failed to process photo');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.full_name || !formData.email || !formData.password || !formData.phone) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    try {
      if (registrationType === 'user') {
        // Register regular user
        const user = await apiClient.auth.register(
          formData.full_name,
          formData.email,
          formData.password,
          formData.phone,
          'user'
        );
        
        toast.success('Account created successfully!');
        setTimeout(() => {
          navigate(createPageUrl('Home'));
        }, 1500);
      } else {
        // Register agent
        console.log('Starting agent registration with data:', formData);
        try {
          // First create user account
          const user = await apiClient.auth.register(
            formData.full_name,
            formData.email,
            formData.password,
            formData.phone,
            'agent'
          );
          
          console.log('User created successfully:', user);
          
          // Then create agent profile with only required fields
          const agentData = {
            full_name: formData.full_name,
            email: formData.email,
            phone: formData.phone,
            photo: formData.photo || '',
            bio: formData.bio || '',
            specialization: formData.specialization,
            experience_years: formData.experience_years,
            languages: formData.languages,
            properties_sold: formData.properties_sold,
            user_id: user.id,
            created_date: Date.now()
          };
          
          console.log('Creating agent with data:', agentData);
          
          await apiClient.entities.Agent.create(agentData);
          console.log('Agent profile created successfully');
          toast.success('Agent registration successful!');
          navigate(createPageUrl('AgentDashboard'));
        } catch (error) {
          console.error('Agent registration error:', error);
          const errorMessage = error.response?.data?.message || error.message || 'Agent registration failed. Please try again.';
          toast.error(errorMessage);
          
          // If user already exists, show specific message
          if (error.response?.status === 400 && error.response?.data?.message === 'User already exists') {
            toast.error('An account with this email already exists. Please try logging in instead.');
          }
        }
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(errorMessage);
    }
  };

  const commonLanguages = ['English', 'Urdu', 'Sindhi', 'Punjabi', 'Arabic'];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card className="border-0 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-[#1a365d] to-[#2a4a7d] text-white">
            <CardTitle className="text-2xl">Create Your Account</CardTitle>
            <p className="text-gray-200 text-sm mt-2">
              Join The Olympic Estate and find your dream property
            </p>
          </CardHeader>
          <CardContent className="p-8">
            {/* Registration Type Selection */}
            <div className="mb-8">
              <label className="block text-sm font-medium mb-3">I want to register as:</label>
              <div className="grid md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRegistrationType('user')}
                  className={`p-6 rounded-xl border-2 transition-all text-left ${
                    registrationType === 'user'
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      registrationType === 'user' ? 'bg-amber-500' : 'bg-gray-200'
                    }`}>
                      <User className={`w-6 h-6 ${registrationType === 'user' ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Regular User</h3>
                      <p className="text-sm text-gray-500">Browse and inquire about properties</p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRegistrationType('agent')}
                  className={`p-6 rounded-xl border-2 transition-all text-left ${
                    registrationType === 'agent'
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      registrationType === 'agent' ? 'bg-amber-500' : 'bg-gray-200'
                    }`}>
                      <Building2 className={`w-6 h-6 ${registrationType === 'agent' ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Real Estate Agent</h3>
                      <p className="text-sm text-gray-500">List properties and manage clients</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {registrationType === 'user' ? (
                <div className="space-y-6">
                  <div className="text-center mb-8">
                    <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">User Registration</h3>
                    <p className="text-gray-600">
                      Create your account to browse and inquire about properties
                    </p>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Full Name</label>
                      <Input
                        name="full_name"
                        value={formData.full_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                        placeholder="Enter your full name"
                        required
                        className="h-12"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <Input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="Enter your email"
                        required
                        className="h-12"
                      />
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Password</label>
                      <Input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                        placeholder="Create a password"
                        required
                        className="h-12"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Phone</label>
                      <Input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="Enter your phone number"
                        required
                        className="h-12"
                      />
                    </div>
                  </div>
                  
                  <Button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg shadow-amber-500/30"
                  >
                    Create Account
                  </Button>
                  
                  <p className="text-center text-sm text-gray-500">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => apiClient.auth.redirectToLogin(createPageUrl('Home'))}
                      className="text-amber-600 hover:underline font-medium"
                    >
                      Login here
                    </button>
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="text-center mb-8">
                    <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Agent Registration</h3>
                    <p className="text-gray-600">
                      Complete your profile to start listing properties and managing clients
                    </p>
                  </div>
                  
                  {/* Profile Photo */}
                  <div className="text-center">
                    <label className="block text-sm font-medium mb-3">Profile Photo</label>
                    <div className="flex justify-center">
                      <div className="relative">
                        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                          {formData.photo ? (
                            <img src={formData.photo} alt="Profile" className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-12 h-12 text-gray-400" />
                          )}
                        </div>
                        <label htmlFor="photo-upload" className="absolute bottom-0 right-0 bg-amber-500 text-white p-2 rounded-full cursor-pointer hover:bg-amber-600">
                          <Upload className="w-4 h-4" />
                        </label>
                        <input
                          id="photo-upload"
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Full Name</label>
                      <Input
                        name="full_name"
                        value={formData.full_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                        placeholder="Enter your full name"
                        required
                        className="h-12"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <Input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="Enter your email"
                        required
                        className="h-12"
                      />
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Password</label>
                      <Input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                        placeholder="Create a password"
                        required
                        className="h-12"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Phone</label>
                      <Input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="Enter your phone number"
                        required
                        className="h-12"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Bio</label>
                    <Textarea
                      name="bio"
                      value={formData.bio}
                      onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                      placeholder="Tell clients about your experience and expertise..."
                      rows={4}
                      className="resize-none"
                    />
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Specialization</label>
                      <Select value={formData.specialization} onValueChange={(value) => setFormData(prev => ({ ...prev, specialization: value }))}>
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="Select specialization" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Residential Sales">Residential Sales</SelectItem>
                          <SelectItem value="Commercial Properties">Commercial Properties</SelectItem>
                          <SelectItem value="Luxury Properties">Luxury Properties</SelectItem>
                          <SelectItem value="Property Management">Property Management</SelectItem>
                          <SelectItem value="Real Estate Investment">Real Estate Investment</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Years of Experience</label>
                      <Input
                        type="number"
                        name="experience_years"
                        value={formData.experience_years}
                        onChange={(e) => setFormData(prev => ({ ...prev, experience_years: parseInt(e.target.value) || 0 }))}
                        placeholder="Years of experience"
                        min="0"
                        className="h-12"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-3">Languages</label>
                    <div className="flex flex-wrap gap-2">
                      {commonLanguages.map(lang => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => handleLanguageToggle(lang)}
                          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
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
                    <label className="block text-sm font-medium mb-2">Properties Sold</label>
                    <Input
                      type="number"
                      name="properties_sold"
                      value={formData.properties_sold}
                      onChange={(e) => setFormData(prev => ({ ...prev, properties_sold: parseInt(e.target.value) || 0 }))}
                      placeholder="Number of properties sold"
                      min="0"
                      className="h-12"
                    />
                  </div>
                  
                  <Button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg shadow-amber-500/30"
                  >
                    Create Agent Account
                  </Button>
                  
                  <p className="text-center text-sm text-gray-500">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => navigate(createPageUrl('AgentRegistration'))}
                      className="text-amber-600 hover:underline font-medium"
                    >
                      Complete your agent profile
                    </button>
                  </p>
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}