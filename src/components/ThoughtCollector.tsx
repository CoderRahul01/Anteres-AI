import React, { useState, useEffect } from 'react';
import { saveThoughtFragment, getTodayFragments, deleteThoughtFragment } from '@/lib/firestore-service';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Plus, 
  Trash2, 
  Clock, 
  Brain, 
  MessageSquare,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

export const ThoughtCollector = ({ onCompile }: { onCompile: (compiled: string) => void }) => {
  const { user } = useAuth();
  const [thought, setThought] = useState('');
  const [fragments, setFragments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      const unsubscribe = getTodayFragments(user.uid, (data) => {
        setFragments(data);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleAddThought = async () => {
    if (!thought.trim()) return;
    setLoading(true);
    try {
      await saveThoughtFragment(thought.trim());
      setThought('');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteThoughtFragment(id);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCompile = () => {
    const compiled = fragments.map(f => f.content).join('\n\n---\n\n');
    onCompile(compiled);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 text-white">
            <Brain className="w-5 h-5 text-blue-500" />
            Daily Thought Collector
          </CardTitle>
          <CardDescription className="text-white/60">
            Drop fragments throughout the day. We'll compile them into your content engine.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Textarea 
              placeholder="What's on your mind right now? A meeting note, an observation, a morning thought..."
              value={thought}
              onChange={(e) => setThought(e.target.value)}
              className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/20 resize-none focus-visible:ring-blue-500/50 pr-12"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.metaKey) {
                  handleAddThought();
                }
              }}
            />
            <Button 
              size="icon"
              className="absolute bottom-3 right-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-10 w-10"
              onClick={handleAddThought}
              disabled={loading || !thought.trim()}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-5 h-5" />}
            </Button>
          </div>
          <p className="text-[10px] text-white/20 font-medium uppercase tracking-widest text-right">
            Press Cmd + Enter to save
          </p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h4 className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
            <Clock className="w-3 h-3" />
            Today's Fragments ({fragments.length})
          </h4>
          {fragments.length > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 h-7 text-[10px] font-bold uppercase tracking-widest"
              onClick={handleCompile}
            >
              Compile for AI
            </Button>
          )}
        </div>

        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          <AnimatePresence mode="popLayout">
            {fragments.map((fragment) => (
              <motion.div
                key={fragment.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="group relative bg-white/5 border border-white/5 rounded-2xl p-4 hover:border-white/10 transition-all"
              >
                <div className="flex justify-between gap-4">
                  <p className="text-sm text-white/80 leading-relaxed">{fragment.content}</p>
                  <button 
                    onClick={() => handleDelete(fragment.id)}
                    className="text-white/10 hover:text-red-400 transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="w-1 h-1 bg-blue-500 rounded-full" />
                  <span className="text-[10px] text-white/20 font-medium">
                    {fragment.createdAt?.toDate ? fragment.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {fragments.length === 0 && (
            <div className="py-12 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white/10" />
              </div>
              <div className="max-w-[200px]">
                <p className="text-sm font-medium text-white/20">No fragments captured yet today.</p>
                <p className="text-[10px] text-white/10 mt-1">Your thoughts will appear here as you collect them.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
