import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { remoteClient } from '@/api/remoteClient';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ArrowLeft, Save, Loader2, X, Upload } from 'lucide-react';

const DHA_LOCATIONS = [
  "DHA Phase 1", "DHA Phase 2", "DHA Phase 2 Extension", "DHA Phase 3",
  "DHA Phase 4", "DHA Phase 5", "DHA Phase 6", "DHA Phase 7",
  "DHA Phase 7 Extension", "DHA Phase 8", "DHA City Karachi",
  "Creek Vista", "Emaar Crescent Bay", "Defence View",
  "Bukhari Commercial", "Khayaban-e-Shahbaz", "Saba Commercial",
  "Badar Commercial", "Ittehad Commercial", "Zamzama Commercial",
  "Sehar Commercial", "Tauheed Commercial",
  "Khayaban-e-Ittehad", "Khayaban-e-Hafiz", "Khayaban-e-Bahria",
  "Khayaban-e-Shamsheer", "26th Street", "Abdul Sattar Edhi Avenue"
];

const AMENITIES_LIST = [
  "Swimming Pool", "Gym", "Garden", "Parking", "Security",
  "Generator Backup", "CCTV", "Servant Quarter", "Central AC",
  "Elevator", "Water Bore", "Store Room", "Balcony"
];

export default function AdminPropertyForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const propertyId = urlParams.get('id');
  const isEdit = !!propertyId;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    property_type: 'house',
    listing_type: 'sale',
    price: '',
    location: '',
    bedrooms: '',
    bathrooms: '',
    area_sqft: '',
    area_sqyd: '',
    images: [],
    video_url: '',
    virtual_tour: '',
    featured: false,
    amenities: [],
    contact_phone: '+92 300 1234567',
    status: 'available'
  });

  useEffect(() => {
    const checkAuth = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      if (currentUser.role !== 'admin') {
        window.location.href = createPageUrl('Home');
      }
    };
    checkAuth();
  }, []);

  const { data: property } = useQuery({
    queryKey: ['property-edit', propertyId],
    queryFn: async () => {
      const properties = await base44.entities.Property.filter({ id: propertyId });
      return properties[0];
    },
    enabled: isEdit
  });

  useEffect(() => {
    if (property) {
      setFormData({
        title: property.title || '',
        description: property.description || '',
        property_type: property.property_type || 'house',
        listing_type: property.listing_type || 'sale',
        price: property.price || '',
        location: property.location || '',
        bedrooms: property.bedrooms || '',
        bathrooms: property.bathrooms || '',
        area_sqft: property.area_sqft || '',
        area_sqyd: property.area_sqyd || '',
        images: property.images || [],
        video_url: property.video_url || '',
        virtual_tour: property.virtual_tour || '',
        featured: property.featured || false,
        amenities: property.amenities || [],
        contact_phone: property.contact_phone || '+92 300 1234567',
        status: property.status || 'available'
      });
    }
  }, [property]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (isEdit) {
        return base44.entities.Property.update(propertyId, data);
      } else {
        return base44.entities.Property.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      toast.success(isEdit ? 'Property updated successfully' : 'Property created successfully');
      navigate(createPageUrl('AdminProperties'));
    },
    onError: () => {
      toast.error('Failed to save property');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      price: parseFloat(formData.price),
      bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : null,
      bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : null,
      area_sqft: formData.area_sqft ? parseFloat(formData.area_sqft) : null,
      area_sqyd: formData.area_sqyd ? parseFloat(formData.area_sqyd) : null
    };

    saveMutation.mutate(submitData);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    setLoading(true);

    const uploadedUrls = [];
    for (const file of files) {
      const result = await base44.integrations.Core.UploadFile({ file });
      uploadedUrls.push(result.file_url);
    }

    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...uploadedUrls]
    }));
    setLoading(false);
    toast.success('Images uploaded successfully');
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const toggleAmenity = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#1a365d] py-8">
        <div className="container mx-auto px-4">
          <Link to={createPageUrl('AdminProperties')}>
            <Button variant="ghost" className="text-white hover:text-gray-200 mb-4">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Properties
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-white">
            {isEdit ? 'Edit Property' : 'Add New Property'}
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info */}
              <Card className="border-0 shadow-lg rounded-2xl">
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Property Title *</Label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      placeholder="e.g. Luxurious 500 Sq Yard Bungalow in DHA Phase 6"
                      required
                      className="rounded-xl"
                    />
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Describe the property..."
                      className="rounded-xl min-h-[150px]"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Property Type *</Label>
                      <Select value={formData.property_type} onValueChange={(v) => setFormData({...formData, property_type: v})}>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="house">House</SelectItem>
                          <SelectItem value="apartment">Apartment</SelectItem>
                          <SelectItem value="plot">Plot</SelectItem>
                          <SelectItem value="commercial">Commercial</SelectItem>
                          <SelectItem value="penthouse">Penthouse</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Listing Type *</Label>
                      <Select value={formData.listing_type} onValueChange={(v) => setFormData({...formData, listing_type: v})}>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sale">For Sale</SelectItem>
                          <SelectItem value="rent">For Rent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Location *</Label>
                    <Select value={formData.location} onValueChange={(v) => setFormData({...formData, location: v})}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        {DHA_LOCATIONS.map(loc => (
                          <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Property Details */}
              <Card className="border-0 shadow-lg rounded-2xl">
                <CardHeader>
                  <CardTitle>Property Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Price (PKR) *</Label>
                      <Input
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                        placeholder="e.g. 50000000"
                        required
                        className="rounded-xl"
                      />
                    </div>

                    <div>
                      <Label>Status</Label>
                      <Select value={formData.status} onValueChange={(v) => setFormData({...formData, status: v})}>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="sold">Sold</SelectItem>
                          <SelectItem value="rented">Rented</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Bedrooms</Label>
                      <Input
                        type="number"
                        value={formData.bedrooms}
                        onChange={(e) => setFormData({...formData, bedrooms: e.target.value})}
                        placeholder="e.g. 4"
                        className="rounded-xl"
                      />
                    </div>

                    <div>
                      <Label>Bathrooms</Label>
                      <Input
                        type="number"
                        value={formData.bathrooms}
                        onChange={(e) => setFormData({...formData, bathrooms: e.target.value})}
                        placeholder="e.g. 5"
                        className="rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Area (Sq. Ft)</Label>
                      <Input
                        type="number"
                        value={formData.area_sqft}
                        onChange={(e) => setFormData({...formData, area_sqft: e.target.value})}
                        placeholder="e.g. 2500"
                        className="rounded-xl"
                      />
                    </div>

                    <div>
                      <Label>Area (Sq. Yards)</Label>
                      <Input
                        type="number"
                        value={formData.area_sqyd}
                        onChange={(e) => setFormData({...formData, area_sqyd: e.target.value})}
                        placeholder="e.g. 500"
                        className="rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Contact Phone</Label>
                    <Input
                      value={formData.contact_phone}
                      onChange={(e) => setFormData({...formData, contact_phone: e.target.value})}
                      placeholder="+92 300 1234567"
                      className="rounded-xl"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Video & Virtual Tour */}
              <Card className="border-0 shadow-lg rounded-2xl">
                <CardHeader>
                  <CardTitle>Video & Virtual Tour</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Video Tour URL</Label>
                    <Input
                      value={formData.video_url}
                      onChange={(e) => setFormData({...formData, video_url: e.target.value})}
                      placeholder="e.g. https://www.youtube.com/embed/VIDEO_ID"
                      className="rounded-xl"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Enter YouTube embed URL or direct video link
                    </p>
                  </div>

                  <div>
                    <Label>360° Virtual Tour URL</Label>
                    <Input
                      value={formData.virtual_tour}
                      onChange={(e) => setFormData({...formData, virtual_tour: e.target.value})}
                      placeholder="e.g. Matterport or other 360 tour embed URL"
                      className="rounded-xl"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Enter Matterport or other 360 tour embed URL
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Amenities */}
              <Card className="border-0 shadow-lg rounded-2xl">
                <CardHeader>
                  <CardTitle>Amenities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {AMENITIES_LIST.map(amenity => (
                      <div key={amenity} className="flex items-center space-x-2">
                        <Checkbox
                          id={amenity}
                          checked={formData.amenities.includes(amenity)}
                          onCheckedChange={() => toggleAmenity(amenity)}
                        />
                        <label htmlFor={amenity} className="text-sm cursor-pointer">
                          {amenity}
                        </label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Images */}
              <Card className="border-0 shadow-lg rounded-2xl">
                <CardHeader>
                  <CardTitle>Property Images</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      {loading ? (
                        <Loader2 className="w-10 h-10 text-gray-400 mx-auto mb-2 animate-spin" />
                      ) : (
                        <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                      )}
                      <p className="text-sm text-gray-600">Click to upload images</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 10MB</p>
                    </label>
                  </div>

                  {formData.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {formData.images.map((img, i) => (
                        <div key={i} className="relative group">
                          <img src={img} alt="" className="w-full h-24 object-cover rounded-lg" />
                          <button
                            type="button"
                            onClick={() => removeImage(i)}
                            className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Options */}
              <Card className="border-0 shadow-lg rounded-2xl">
                <CardHeader>
                  <CardTitle>Options</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="featured"
                      checked={formData.featured}
                      onCheckedChange={(checked) => setFormData({...formData, featured: checked})}
                    />
                    <label htmlFor="featured" className="text-sm cursor-pointer">
                      Mark as Featured Property
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Submit */}
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                className="w-full h-14 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-lg font-semibold"
              >
                {saveMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    {isEdit ? 'Update Property' : 'Create Property'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}