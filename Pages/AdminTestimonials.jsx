import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { remoteClient } from '@/api/remoteClient';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Star, Plus, Edit, Trash2, Image as ImageIcon, Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminTestimonials() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', photo: '', feedback: '', rating: 5, featured: false
  });

  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await base44.auth.me();
        if (user.role !== 'admin') navigate(createPageUrl('Home'));
      } catch (e) {
        navigate(createPageUrl('Home'));
      }
    };
    checkAuth();
  }, []);

  const { data: testimonials = [], isLoading } = useQuery({
    queryKey: ['testimonials'],
    queryFn: () => base44.entities.Testimonial.list('-created_date')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Testimonial.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast.success('Testimonial created successfully');
      setDialogOpen(false);
      setFormData({ name: '', photo: '', feedback: '', rating: 5, featured: false });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Testimonial.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast.success('Testimonial updated successfully');
      setDialogOpen(false);
      setEditingTestimonial(null);
      setFormData({ name: '', photo: '', feedback: '', rating: 5, featured: false });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Testimonial.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast.success('Testimonial deleted successfully');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingTestimonial) {
      updateMutation.mutate({ id: editingTestimonial.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (testimonial) => {
    setEditingTestimonial(testimonial);
    setFormData({
      name: testimonial.name,
      photo: testimonial.photo || '',
      feedback: testimonial.feedback,
      rating: testimonial.rating,
      featured: testimonial.featured
    });
    setDialogOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData({ ...formData, photo: file_url });
    toast.success('Image uploaded');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('AdminDashboard')}>
              <Button variant="ghost">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Manage Testimonials</h1>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-amber-500 hover:bg-amber-600" onClick={() => {
                setEditingTestimonial(null);
                setFormData({ name: '', photo: '', feedback: '', rating: 5, featured: false });
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Testimonial
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingTestimonial ? 'Edit' : 'Add'} Testimonial</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  placeholder="Customer Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                
                <div>
                  <label className="block text-sm font-medium mb-2">Customer Photo</label>
                  <div className="flex gap-4 items-center">
                    {formData.photo && (
                      <img src={formData.photo} alt="Preview" className="w-16 h-16 rounded-full object-cover" />
                    )}
                    <Input type="file" accept="image/*" onChange={handleImageUpload} />
                  </div>
                </div>

                <Textarea
                  placeholder="Feedback"
                  value={formData.feedback}
                  onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
                  required
                  className="min-h-[120px]"
                />

                <div>
                  <label className="block text-sm font-medium mb-2">Rating: {formData.rating}</label>
                  <div className="flex gap-2">
                    {[1,2,3,4,5].map(rating => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setFormData({ ...formData, rating })}
                        className={`w-10 h-10 rounded-full ${formData.rating >= rating ? 'bg-amber-500' : 'bg-gray-200'} flex items-center justify-center`}
                      >
                        <Star className={`w-5 h-5 ${formData.rating >= rating ? 'text-white fill-white' : 'text-gray-400'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span>Featured on homepage</span>
                </label>

                <Button type="submit" className="w-full bg-[#1a365d]">
                  {editingTestimonial ? 'Update' : 'Create'} Testimonial
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map(testimonial => (
              <Card key={testimonial.id} className="relative">
                {testimonial.featured && (
                  <Badge className="absolute top-4 right-4 bg-amber-500">Featured</Badge>
                )}
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <img
                      src={testimonial.photo || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=200'}
                      alt={testimonial.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div>
                      <CardTitle className="text-lg">{testimonial.name}</CardTitle>
                      <div className="flex gap-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < testimonial.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{testimonial.feedback}</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(testimonial)}>
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => deleteMutation.mutate(testimonial.id)}>
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}