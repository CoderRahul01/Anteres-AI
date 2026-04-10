import React, { useState } from 'react';
import { generateLeadsAI } from '@/lib/huggingface';
import { saveLead } from '@/lib/firestore-service';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { 
  Sparkles, 
  Search, 
  MapPin, 
  Target, 
  Briefcase, 
  TrendingUp, 
  Loader2,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const LeadGenerator = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [leads, setLeads] = useState<any[]>([]);
  const [config, setConfig] = useState({
    service: 'portfolio',
    region: 'India',
    niche: '',
    budget: '₹25,000 - ₹50,000'
  });

  const handleGenerate = async () => {
    if (!config.niche) return;
    setLoading(true);
    try {
      const results = await generateLeadsAI(config);
      setLeads(results);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLead = async (lead: any) => {
    if (!user) return;
    try {
      await saveLead({
        ...lead,
        ownerUid: user.uid,
        status: 'new',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      setLeads(leads.filter(l => l.company !== lead.company));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">AI Lead Intelligence</h1>
        <p className="text-white/40">Research and surface high-intent leads using Anteratic's custom AI models.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Configuration Panel */}
        <Card className="lg:col-span-1 bg-white/5 border-white/10 backdrop-blur-xl h-fit sticky top-28">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-white">
              <Target className="w-5 h-5 text-blue-500" />
              Targeting
            </CardTitle>
            <CardDescription className="text-white/60">Define your ideal client profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-white/40">Service Offering</label>
              <Select 
                value={config.service} 
                onValueChange={(v) => setConfig({...config, service: v})}
              >
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0a0a0a] border-white/10 text-white">
                  <SelectItem value="portfolio">Portfolio Studio</SelectItem>
                  <SelectItem value="ai">AI Consultancy</SelectItem>
                  <SelectItem value="devops">DevOps-as-a-Service</SelectItem>
                  <SelectItem value="mcp">MCP / Automation</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-white/40">Target Niche</label>
              <Input 
                placeholder="e.g. Wedding Photographers" 
                value={config.niche}
                onChange={(e) => setConfig({...config, niche: e.target.value})}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/20"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-white/40">Region</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <Input 
                  placeholder="e.g. Delhi, India" 
                  value={config.region}
                  onChange={(e) => setConfig({...config, region: e.target.value})}
                  className="bg-white/5 border-white/10 pl-10 text-white placeholder:text-white/20"
                />
              </div>
            </div>

            <Button 
              className="w-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 py-6"
              onClick={handleGenerate}
              disabled={loading || !config.niche}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              Research Leads
            </Button>
          </CardContent>
        </Card>

        {/* Results Panel */}
        <div className="lg:col-span-3 space-y-6">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20 space-y-4"
              >
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <Search className="absolute inset-0 m-auto w-8 h-8 text-blue-500 animate-pulse" />
                </div>
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-white">AI is researching...</h3>
                  <p className="text-white/40">Scanning market signals for authentic opportunities.</p>
                </div>
              </motion.div>
            ) : leads.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {leads.map((lead, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card className="bg-white/5 border-white/10 hover:border-blue-500/50 transition-all group overflow-hidden relative">
                      <div className="absolute top-0 right-0 p-4">
                        <Badge className={cn(
                          "bg-blue-500/10 text-blue-400 border-blue-500/20",
                          lead.score > 90 && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        )}>
                          {lead.score}% Match
                        </Badge>
                      </div>
                      <CardHeader>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-blue-500/10 group-hover:border-blue-500/20 transition-colors">
                            <Briefcase className="w-5 h-5 text-white/60 group-hover:text-blue-400" />
                          </div>
                          <div>
                            <CardTitle className="text-lg text-white">{lead.name}</CardTitle>
                            <CardDescription className="text-white/60">{lead.role} @ {lead.company}</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                          <p className="text-xs font-bold uppercase tracking-widest text-white/20 mb-1">Pain Point</p>
                          <p className="text-sm text-white/80">{lead.painPoint}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-emerald-400">
                            <TrendingUp className="w-4 h-4" />
                            <span className="text-sm font-bold">₹{lead.estimatedValue?.toLocaleString()}</span>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="border-white/10 hover:bg-blue-600 hover:text-white text-white"
                            onClick={() => handleSaveLead(lead)}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add to CRM
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-white/5 rounded-3xl bg-white/[0.02]">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                  <Target className="w-8 h-8 text-white/20" />
                </div>
                <h3 className="text-xl font-bold text-white">Ready to scale?</h3>
                <p className="text-white/40 max-w-xs text-center mt-2">
                  Configure your targeting parameters and let AI find your next high-value client.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
