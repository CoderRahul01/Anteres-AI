import React, { useEffect, useState } from 'react';
import { getLeads, updateLead, deleteLead } from '@/lib/firestore-service';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MoreVertical, 
  Trash2, 
  ChevronRight, 
  Clock, 
  Briefcase, 
  MapPin,
  Filter,
  Search,
  Plus
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

const STAGES = [
  { id: 'new', label: 'New Leads', color: 'bg-blue-500' },
  { id: 'contacted', label: 'Contacted', color: 'bg-purple-500' },
  { id: 'replied', label: 'Replied', color: 'bg-orange-500' },
  { id: 'converted', label: 'Converted', color: 'bg-emerald-500' },
  { id: 'dead', label: 'Dead', color: 'bg-zinc-500' },
];

export const CRMPipeline = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (user) {
      const unsubscribe = getLeads(user.uid, (data) => {
        setLeads(data);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    try {
      await updateLead(leadId, { status: newStatus, updatedAt: new Date().toISOString() });
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (leadId: string) => {
    try {
      await deleteLead(leadId);
    } catch (error) {
      console.error(error);
    }
  };

  const filteredLeads = leads.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Sales Pipeline</h1>
          <p className="text-white/40">Manage your agency's deal flow and client relationships.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
            <input 
              type="text"
              placeholder="Search leads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 w-64"
            />
          </div>
          <Button variant="outline" className="border-white/10 text-white hover:bg-white/5">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-500 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Add Lead
          </Button>
        </div>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-8 custom-scrollbar min-h-[70vh]">
        {STAGES.map((stage) => (
          <div key={stage.id} className="flex-shrink-0 w-80 space-y-4">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", stage.color)} />
                <h3 className="font-bold text-sm uppercase tracking-widest text-white/60">{stage.label}</h3>
                <Badge variant="outline" className="bg-white/5 border-white/10 text-white/40 text-[10px]">
                  {filteredLeads.filter(l => l.status === stage.id).length}
                </Badge>
              </div>
              <MoreVertical className="w-4 h-4 text-white/20 cursor-pointer hover:text-white transition-colors" />
            </div>

            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {filteredLeads
                  .filter((l) => l.status === stage.id)
                  .map((lead) => (
                    <motion.div
                      key={lead.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group"
                    >
                      <Card className="bg-white/5 border-white/10 hover:border-white/20 transition-all cursor-grab active:cursor-grabbing overflow-hidden">
                        <CardContent className="p-4 space-y-4">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <h4 className="font-bold text-white group-hover:text-blue-400 transition-colors">{lead.name}</h4>
                              <p className="text-xs text-white/40 flex items-center gap-1">
                                <Briefcase className="w-3 h-3" />
                                {lead.company}
                              </p>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger className="h-8 w-8 flex items-center justify-center rounded-lg text-white/20 hover:text-white hover:bg-white/5 transition-colors">
                                <MoreVertical className="w-4 h-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-[#0a0a0a] border-white/10 text-white">
                                <DropdownMenuItem onClick={() => handleDelete(lead.id!)} className="text-red-400 hover:bg-red-400/10">
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete Lead
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <Badge variant="outline" className="bg-blue-500/5 border-blue-500/20 text-blue-400 text-[10px] uppercase tracking-tighter">
                              {lead.service}
                            </Badge>
                            {lead.score > 80 && (
                              <Badge variant="outline" className="bg-emerald-500/5 border-emerald-500/20 text-emerald-400 text-[10px] uppercase tracking-tighter">
                                High Fit
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-white/5">
                            <div className="flex items-center gap-1 text-[10px] text-white/40">
                              <Clock className="w-3 h-3" />
                              {lead.updatedAt?.toDate 
                                ? lead.updatedAt.toDate().toLocaleDateString() 
                                : new Date(lead.updatedAt).toLocaleDateString()}
                            </div>
                            <div className="flex gap-1">
                              {STAGES.filter(s => s.id !== stage.id).map(s => (
                                <button
                                  key={s.id}
                                  onClick={() => handleStatusChange(lead.id!, s.id)}
                                  className={cn(
                                    "w-6 h-6 rounded-full flex items-center justify-center border border-white/10 hover:border-white/40 transition-all",
                                    s.color.replace('bg-', 'text-')
                                  )}
                                  title={`Move to ${s.label}`}
                                >
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
              </AnimatePresence>
              
              {filteredLeads.filter(l => l.status === stage.id).length === 0 && (
                <div className="py-8 border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center text-white/20">
                  <p className="text-xs font-medium">No leads in this stage</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
