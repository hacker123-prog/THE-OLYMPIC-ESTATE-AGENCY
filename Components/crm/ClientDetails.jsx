import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { remoteClient } from '@/api/remoteClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, Calendar, Edit, Plus, Loader2, Phone, Mail, MapPin, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function ClientDetails({ client, agent, onClose, onEdit }) {
  const queryClient = useQueryClient();
  const [noteType, setNoteType] = useState('general');
  const [noteContent, setNoteContent] = useState('');
  const [followUpTitle, setFollowUpTitle] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpDesc, setFollowUpDesc] = useState('');

  const { data: notes = [] } = useQuery({
    queryKey: ['client-notes', client.id],
    queryFn: () => base44.entities.ClientNote.filter({ client_id: client.id }, '-created_date')
  });

  const { data: followUps = [] } = useQuery({
    queryKey: ['client-followups', client.id],
    queryFn: () => base44.entities.FollowUp.filter({ client_id: client.id }, '-follow_up_date')
  });

  const addNoteMutation = useMutation({
    mutationFn: (data) => base44.entities.ClientNote.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-notes'] });
      setNoteContent('');
      toast.success('Note added');
    }
  });

  const addFollowUpMutation = useMutation({
    mutationFn: (data) => base44.entities.FollowUp.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-followups'] });
      queryClient.invalidateQueries({ queryKey: ['agent-followups'] });
      setFollowUpTitle('');
      setFollowUpDate('');
      setFollowUpDesc('');
      toast.success('Follow-up scheduled');
    }
  });

  const handleAddNote = (e) => {
    e.preventDefault();
    addNoteMutation.mutate({
      client_id: client.id,
      agent_id: agent.id,
      note_type: noteType,
      content: noteContent
    });
  };

  const handleAddFollowUp = (e) => {
    e.preventDefault();
    addFollowUpMutation.mutate({
      client_id: client.id,
      agent_id: agent.id,
      title: followUpTitle,
      description: followUpDesc,
      follow_up_date: followUpDate
    });
  };

  const formatPrice = (price) => {
    if (!price) return '-';
    if (price >= 10000000) return `${(price / 10000000).toFixed(2)} Crore`;
    if (price >= 100000) return `${(price / 100000).toFixed(2)} Lac`;
    return price.toLocaleString();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl">{client.full_name}</DialogTitle>
            <Button onClick={onEdit} variant="outline" size="sm">
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          </div>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <Card className="p-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="w-4 h-4 text-amber-500" />
                <span>{client.phone}</span>
              </div>
              {client.email && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4 text-amber-500" />
                  <span>{client.email}</span>
                </div>
              )}
              <div className="flex gap-2">
                <Badge className={
                  client.client_type === 'buyer' ? 'bg-blue-100 text-blue-800' :
                  client.client_type === 'seller' ? 'bg-green-100 text-green-800' :
                  'bg-purple-100 text-purple-800'
                }>
                  {client.client_type}
                </Badge>
                <Badge className={
                  client.status === 'lead' ? 'bg-amber-100 text-amber-800' :
                  client.status === 'active' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }>
                  {client.status}
                </Badge>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="space-y-3">
              {(client.budget_min || client.budget_max) && (
                <div className="flex items-center gap-2 text-gray-600">
                  <DollarSign className="w-4 h-4 text-amber-500" />
                  <span>
                    PKR {formatPrice(client.budget_min)} - {formatPrice(client.budget_max)}
                  </span>
                </div>
              )}
              {client.preferred_locations?.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 text-gray-600 mb-2">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    <span className="font-medium">Preferred Locations:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {client.preferred_locations.map((loc, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{loc}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {client.property_requirements && (
          <Card className="p-4 mb-6">
            <h4 className="font-semibold mb-2">Property Requirements</h4>
            <p className="text-gray-600">{client.property_requirements}</p>
          </Card>
        )}

        {client.notes && (
          <Card className="p-4 mb-6">
            <h4 className="font-semibold mb-2">General Notes</h4>
            <p className="text-gray-600 whitespace-pre-line">{client.notes}</p>
          </Card>
        )}

        <Tabs defaultValue="notes">
          <TabsList>
            <TabsTrigger value="notes">Communication History</TabsTrigger>
            <TabsTrigger value="followups">Follow-ups</TabsTrigger>
          </TabsList>

          <TabsContent value="notes" className="space-y-4">
            <form onSubmit={handleAddNote} className="space-y-3">
              <select
                value={noteType}
                onChange={(e) => setNoteType(e.target.value)}
                className="px-3 py-2 border rounded-lg w-full"
              >
                <option value="general">General Note</option>
                <option value="call">Phone Call</option>
                <option value="email">Email</option>
                <option value="meeting">Meeting</option>
                <option value="property_viewing">Property Viewing</option>
              </select>
              <Textarea
                required
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Add a note about your interaction..."
              />
              <Button type="submit" disabled={addNoteMutation.isPending} className="bg-amber-500 hover:bg-amber-600">
                <Plus className="w-4 h-4 mr-2" />
                Add Note
              </Button>
            </form>

            <div className="space-y-3">
              {notes.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No communication history yet</p>
              ) : (
                notes.map(note => (
                  <Card key={note.id} className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <Badge variant="outline">{note.note_type}</Badge>
                      <span className="text-xs text-gray-500">
                        {format(new Date(note.created_date), 'MMM d, yyyy h:mm a')}
                      </span>
                    </div>
                    <p className="text-gray-700 whitespace-pre-line">{note.content}</p>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="followups" className="space-y-4">
            <form onSubmit={handleAddFollowUp} className="space-y-3">
              <Input
                required
                value={followUpTitle}
                onChange={(e) => setFollowUpTitle(e.target.value)}
                placeholder="Follow-up title"
              />
              <Input
                required
                type="datetime-local"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />
              <Textarea
                value={followUpDesc}
                onChange={(e) => setFollowUpDesc(e.target.value)}
                placeholder="Description (optional)"
              />
              <Button type="submit" disabled={addFollowUpMutation.isPending} className="bg-amber-500 hover:bg-amber-600">
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Follow-up
              </Button>
            </form>

            <div className="space-y-3">
              {followUps.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No follow-ups scheduled</p>
              ) : (
                followUps.map(followUp => (
                  <Card key={followUp.id} className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold">{followUp.title}</h4>
                      <Badge className={
                        followUp.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        followUp.status === 'completed' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {followUp.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {format(new Date(followUp.follow_up_date), 'MMM d, yyyy h:mm a')}
                    </p>
                    {followUp.description && (
                      <p className="text-gray-700">{followUp.description}</p>
                    )}
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}