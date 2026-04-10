import React, { useState } from 'react';
import { generateLinkedInPostsAI, scoreVoiceAI } from '@/lib/huggingface';
import { ThoughtCollector } from '@/components/ThoughtCollector';
import { NewsSignals } from '@/components/NewsSignals';
import { ContentCalendar } from '@/components/ContentCalendar';
import { saveContentPost } from '@/lib/firestore-service';
import { NewsSignal } from '@/lib/news-service';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Sparkles, 
  Send, 
  Copy, 
  Check, 
  RefreshCw, 
  Loader2,
  MessageSquare,
  Zap,
  Quote,
  FileText,
  Calendar,
  AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

export const ContentEngine = () => {
  const [rawThoughts, setRawThoughts] = useState('');
  const [newsSignals, setNewsSignals] = useState<NewsSignal[]>([]);
  const [generatedPosts, setGeneratedPosts] = useState<any[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleGenerate = async () => {
    if (!rawThoughts.trim()) return;
    setLoading(true);
    try {
      const approvedSignals = newsSignals.filter(s => s.approved);
      const signalsContext = approvedSignals.length > 0 
        ? `NEWS SIGNALS:\n${approvedSignals.map(s => `- ${s.title}: ${s.summary}`).join('\n')}`
        : '';
      
      const fullContext = `${rawThoughts}\n\n${signalsContext}`;
      const posts = await generateLinkedInPostsAI(fullContext);
      
      // Secondary check: Voice Scoring
      const scoredPosts = await Promise.all(posts.map(async (post: any) => {
        const evaluation = await scoreVoiceAI(post.content);
        return { ...post, ...evaluation };
      }));

      setGeneratedPosts(scoredPosts);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (content: string, idx: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleSaveToCalendar = async () => {
    setSaving(true);
    try {
      const today = new Date();
      for (let i = 0; i < generatedPosts.length; i++) {
        const post = generatedPosts[i];
        const scheduledDate = new Date(today);
        scheduledDate.setDate(today.getDate() + i); // Spread over next 5 days
        
        await saveContentPost({
          content: post.content,
          format: post.format,
          status: 'Draft',
          scheduledDate: scheduledDate.toISOString().split('T')[0],
          voiceScore: post.score,
          voiceFeedback: post.feedback
        });
      }
      setGeneratedPosts([]);
      setRawThoughts('');
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Anteres AI Content Engine</h1>
        <p className="text-white/40">Scale your voice. Not your effort. Built for Rahul Pandey.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column: Thought Collector */}
        <div className="lg:col-span-1">
          <ThoughtCollector onCompile={(compiled) => setRawThoughts(compiled)} />
        </div>

        {/* Middle Column: News Signals */}
        <div className="lg:col-span-1">
          <NewsSignals onSignalsUpdate={(signals) => setNewsSignals(signals)} />
        </div>

        {/* Middle Column: Daily Brain Dump & Generation */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-white">
                <FileText className="w-5 h-5 text-blue-500" />
                Daily Brain Dump
              </CardTitle>
              <CardDescription className="text-white/60">
                Review and refine your compiled thoughts before generation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea 
                placeholder="Compiled thoughts will appear here..."
                value={rawThoughts}
                onChange={(e) => setRawThoughts(e.target.value)}
                className="min-h-[300px] bg-white/5 border-white/10 text-white placeholder:text-white/20 resize-none focus-visible:ring-blue-500/50"
              />
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 py-6"
                onClick={handleGenerate}
                disabled={loading || !rawThoughts.trim()}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Sparkles className="w-4 h-4 mr-2" />
                )}
                Generate Weekly Posts
              </Button>
            </CardContent>
          </Card>

          <div className="p-6 rounded-3xl bg-blue-600/5 border border-blue-500/10 space-y-4">
            <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
              <Quote className="w-4 h-4" />
              Voice Fingerprint Active
            </h4>
            <ul className="space-y-2">
              {[
                "Short, punchy rhythm",
                "Real tension & contradictions",
                "Building in public narrative",
                "India-first perspective",
                "Zero corporate fluff"
              ].map((rule, idx) => (
                <li key={idx} className="text-xs text-white/60 flex items-center gap-2">
                  <div className="w-1 h-1 bg-blue-500 rounded-full" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Preview & Save */}
        <div className="lg:col-span-1">
          <Card className="bg-white/5 border-white/10 backdrop-blur-xl h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg text-white">Anteres Drafts</CardTitle>
                <CardDescription className="text-white/60">Review and schedule</CardDescription>
              </div>
              {generatedPosts.length > 0 && (
                <Button 
                  size="sm" 
                  className="bg-emerald-600 hover:bg-emerald-500 text-white"
                  onClick={handleSaveToCalendar}
                  disabled={saving}
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Calendar className="w-4 h-4 mr-2" />}
                  Save to Calendar
                </Button>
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
                    <div className="relative w-16 h-16">
                      <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full" />
                      <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                    <p className="text-white/40">Anteres is extracting your voice...</p>
                  </motion.div>
                ) : generatedPosts.length > 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar"
                  >
                    {generatedPosts.map((post, idx) => (
                      <div key={idx} className={cn(
                        "p-4 rounded-2xl border transition-all space-y-3",
                        post.score >= 7 ? "bg-white/5 border-white/5" : "bg-red-500/5 border-red-500/10"
                      )}>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{post.format}</span>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleCopy(post.content, idx)}
                              className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all"
                              title="Copy for LinkedIn"
                            >
                              {copiedIdx === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                            <div className="flex items-center gap-1.5">
                              {post.score >= 7 ? (
                                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <AlertTriangle className="w-3 h-3 text-red-400" />
                              )}
                              <span className={cn(
                                "text-[10px] font-bold uppercase",
                                post.score >= 7 ? "text-emerald-400" : "text-red-400"
                              )}>
                                Score: {post.score}/10
                              </span>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-white/80 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                        {post.score < 7 && (
                          <div className="pt-2 border-t border-red-500/10">
                            <p className="text-[10px] text-red-400 font-medium italic">
                              Fix: {post.feedback}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 min-h-[400px] border-2 border-dashed border-white/5 rounded-3xl">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
                      <MessageSquare className="w-8 h-8 text-white/20" />
                    </div>
                    <div className="max-w-xs">
                      <h3 className="text-lg font-semibold text-white">Waiting for thoughts</h3>
                      <p className="text-white/40 mt-1">Compile your fragments on the left to generate your content.</p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Calendar View */}
      <div className="pt-8 border-t border-white/5">
        <ContentCalendar />
      </div>
    </div>
  );
};
