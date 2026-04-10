import React, { useState, useEffect } from 'react';
import { generateOutreachAI } from '@/lib/huggingface';
import { getLeads } from '@/lib/firestore-service';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { 
  PenTool, 
  Copy, 
  Check, 
  RefreshCw, 
  Send, 
  MessageSquare, 
  Mail, 
  Phone,
  Sparkles,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const OutreachWriter = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<any[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [type, setType] = useState('LinkedIn DM');
  const [tone, setTone] = useState('Professional');
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      const unsubscribe = getLeads(user.uid, (data) => {
        setLeads(data);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleGenerate = async () => {
    const lead = leads.find(l => l.id === selectedLeadId);
    if (!lead) return;

    setLoading(true);
    try {
      const message = await generateOutreachAI(lead, type, tone);
      setGeneratedMessage(message);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectedLead = leads.find(l => l.id === selectedLeadId);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Outreach Intelligence</h1>
        <p className="text-white/40">Craft hyper-personalized outreach messages that actually get replies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Configuration */}
        <div className="space-y-6">
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-white">
                <PenTool className="w-5 h-5 text-blue-500" />
                Composer
              </CardTitle>
              <CardDescription className="text-white/60">Configure your outreach style</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40">Select Lead</label>
                <Select value={selectedLeadId} onValueChange={setSelectedLeadId}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder="Choose a lead from CRM" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0a0a0a] border-white/10 text-white">
                    {leads.map((lead) => (
                      <SelectItem key={lead.id} value={lead.id || ''}>
                        {lead.name} ({lead.company})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40">Channel</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'LinkedIn DM', icon: MessageSquare },
                    { id: 'Cold Email', icon: Mail },
                    { id: 'WhatsApp', icon: Phone }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setType(item.id)}
                      className={cn(
                        "flex flex-col items-center justify-center p-3 rounded-xl border transition-all gap-2",
                        type === item.id 
                          ? "bg-blue-600/10 border-blue-500 text-blue-400" 
                          : "bg-white/5 border-white/5 text-white/40 hover:border-white/10 hover:text-white"
                      )}
                    >
                      <item.icon className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase tracking-tighter">{item.id.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40">Tone</label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0a0a0a] border-white/10 text-white">
                    <SelectItem value="Professional">Professional</SelectItem>
                    <SelectItem value="Casual">Casual</SelectItem>
                    <SelectItem value="Direct">Direct</SelectItem>
                    <SelectItem value="Value-First">Value-First</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 py-6"
                onClick={handleGenerate}
                disabled={loading || !selectedLeadId}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Sparkles className="w-4 h-4 mr-2" />
                )}
                Generate Message
              </Button>
            </CardContent>
          </Card>

          {selectedLead && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-blue-600/5 border-blue-500/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-blue-400 uppercase tracking-widest">Lead Context</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-white/80">
                    <span className="text-white/40">Pain Point:</span> {selectedLead.painPoint}
                  </p>
                  <p className="text-sm text-white/80">
                    <span className="text-white/40">Service:</span> {selectedLead.service}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Output */}
        <div className="lg:col-span-2">
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg text-white">Generated Message</CardTitle>
                <CardDescription className="text-white/60">AI-crafted personalized outreach</CardDescription>
              </div>
              {generatedMessage && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="border-white/10 text-white hover:bg-white/5" onClick={handleCopy}>
                    {copied ? <Check className="w-4 h-4 mr-2 text-emerald-400" /> : <Copy className="w-4 h-4 mr-2" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                  <Button variant="outline" size="sm" className="border-white/10 text-white hover:bg-white/5" onClick={handleGenerate}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Regenerate
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex-1 pb-8">
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col items-center justify-center space-y-4 min-h-[400px]"
                  >
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                    <p className="text-white/40">Writing your message...</p>
                  </motion.div>
                ) : generatedMessage ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full"
                  >
                    <Textarea 
                      value={generatedMessage}
                      onChange={(e) => setGeneratedMessage(e.target.value)}
                      className="h-full min-h-[400px] bg-white/5 border-white/10 text-white text-lg leading-relaxed resize-none focus-visible:ring-blue-500/50 p-6"
                    />
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 min-h-[400px] border-2 border-dashed border-white/5 rounded-3xl">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
                      <Send className="w-8 h-8 text-white/20" />
                    </div>
                    <div className="max-w-xs">
                      <h3 className="text-lg font-semibold text-white">No message yet</h3>
                      <p className="text-white/40 mt-1">Select a lead and configure your tone to generate a personalized message.</p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
