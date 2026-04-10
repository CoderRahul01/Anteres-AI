import React, { useState } from 'react';
import { fetchNewsSignals, NewsSignal } from '@/lib/news-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Newspaper, 
  RefreshCw, 
  ExternalLink, 
  CheckCircle2, 
  Circle,
  Loader2,
  AlertCircle,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

export const NewsSignals = ({ onSignalsUpdate }: { onSignalsUpdate: (signals: NewsSignal[]) => void }) => {
  const [signals, setSignals] = useState<NewsSignal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNewsSignals();
      setSignals(data);
      onSignalsUpdate(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch news signals");
    } finally {
      setLoading(false);
    }
  };

  const toggleApproval = (idx: number) => {
    const newSignals = [...signals];
    newSignals[idx].approved = !newSignals[idx].approved;
    setSignals(newSignals);
    onSignalsUpdate(newSignals);
  };

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="space-y-1">
          <CardTitle className="text-lg flex items-center gap-2 text-white">
            <Newspaper className="w-5 h-5 text-blue-500" />
            News Signal Agent
          </CardTitle>
          <CardDescription className="text-white/60">
            Fetching market signals to anchor your content in reality.
          </CardDescription>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="border-white/10 text-white hover:bg-white/5"
          onClick={handleFetch}
          disabled={loading}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
          {signals.length > 0 ? "Refresh" : "Fetch Signals"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/10 flex items-center gap-3 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {signals.map((signal, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "p-4 rounded-2xl border transition-all cursor-pointer group",
                  signal.approved 
                    ? "bg-blue-600/5 border-blue-500/20" 
                    : "bg-white/5 border-white/5 opacity-50"
                )}
                onClick={() => toggleApproval(idx)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[10px] uppercase tracking-tighter">
                        {signal.tag}
                      </Badge>
                      <h4 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">
                        {signal.title}
                      </h4>
                    </div>
                    <p className="text-xs text-white/60 leading-relaxed line-clamp-2">
                      {signal.summary}
                    </p>
                    <div className="flex items-center gap-4 pt-1">
                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-bold uppercase tracking-widest">
                        <TrendingUp className="w-3 h-3" />
                        Relevance: {signal.relevance}
                      </div>
                      <a 
                        href={signal.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center gap-1 text-[10px] text-white/20 hover:text-white transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="w-3 h-3" />
                        Source
                      </a>
                    </div>
                  </div>
                  <div className="flex-shrink-0 pt-1">
                    {signal.approved ? (
                      <CheckCircle2 className="w-5 h-5 text-blue-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-white/10" />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {signals.length === 0 && !loading && !error && (
            <div className="py-12 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                <Newspaper className="w-6 h-6 text-white/10" />
              </div>
              <div className="max-w-[200px]">
                <p className="text-sm font-medium text-white/20">No signals fetched yet.</p>
                <p className="text-[10px] text-white/10 mt-1">Click fetch to scan the market for trending topics.</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
