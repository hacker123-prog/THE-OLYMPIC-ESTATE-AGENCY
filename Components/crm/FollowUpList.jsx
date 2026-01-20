import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { remoteClient } from '@/api/remoteClient';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Check, X } from 'lucide-react';
import { format, isPast } from 'date-fns';
import { toast } from 'sonner';

export default function FollowUpList({ followUps, agentId, clients }) {
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.FollowUp.update(id, { 
      status, 
      completed_date: status === 'completed' ? new Date().toISOString() : null 
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-followups'] });
      queryClient.invalidateQueries({ queryKey: ['client-followups'] });
      toast.success('Follow-up updated');
    }
  });

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.full_name || 'Unknown';
  };

  const sortedFollowUps = [...followUps].sort((a, b) => 
    new Date(a.follow_up_date) - new Date(b.follow_up_date)
  );

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle>Upcoming Follow-ups</CardTitle>
      </CardHeader>
      <CardContent>
        {followUps.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No pending follow-ups</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedFollowUps.map(followUp => {
              const isOverdue = isPast(new Date(followUp.follow_up_date));
              return (
                <div key={followUp.id} className={`p-4 border rounded-xl ${isOverdue ? 'border-red-300 bg-red-50' : ''}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{followUp.title}</h4>
                      <p className="text-sm text-gray-600">Client: {getClientName(followUp.client_id)}</p>
                      <p className={`text-sm mt-1 ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                        {format(new Date(followUp.follow_up_date), 'MMM d, yyyy h:mm a')}
                        {isOverdue && ' (Overdue)'}
                      </p>
                      {followUp.description && (
                        <p className="text-sm text-gray-600 mt-2">{followUp.description}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => updateMutation.mutate({ id: followUp.id, status: 'completed' })}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateMutation.mutate({ id: followUp.id, status: 'cancelled' })}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}