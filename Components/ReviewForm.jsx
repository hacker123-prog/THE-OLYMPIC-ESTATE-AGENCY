import React, { useState } from 'react';
import { apiClient } from '@/api/apiClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ReviewForm({ propertyId, agentId, onSuccess }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoveredRating, setHoveredRating] = useState(0);
  const queryClient = useQueryClient();

  const createReview = useMutation({
    mutationFn: async (data) => {
      const user = await apiClient.auth.me();
      return apiClient.entities.Review.create({
        ...data,
        reviewer_name: user.full_name,
        property_id: propertyId,
        agent_id: agentId
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Review submitted! It will be published after moderation.');
      setRating(5);
      setComment('');
      if (onSuccess) onSuccess();
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createReview.mutateAsync({ rating, comment });
    } catch (error) {
      toast.error('Please login to leave a review');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
        <div className="flex gap-2">
          {[1,2,3,4,5].map(star => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              onClick={() => setRating(star)}
              className="transition-transform hover:scale-110"
            >
              <Star 
                className={`w-8 h-8 ${
                  star <= (hoveredRating || rating)
                    ? 'text-amber-500 fill-amber-500'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <Textarea
        placeholder="Share your experience..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        required
        className="min-h-[120px]"
      />

      <Button 
        type="submit" 
        disabled={createReview.isPending}
        className="w-full bg-amber-500 hover:bg-amber-600"
      >
        {createReview.isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          'Submit Review'
        )}
      </Button>
    </form>
  );
}