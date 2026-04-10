import React, { useState, useEffect } from 'react';
import { getContentPosts, updateContentPost, deleteContentPost } from '@/lib/firestore-service';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  MoreVertical,
  Trash2,
  CheckCircle2,
  Clock,
  FileText,
  GripVertical,
  Plus,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const STATUS_COLORS = {
  'Draft': 'bg-white/10 text-white/60 border-white/10',
  'Approved': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Scheduled': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'Posted': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

export const ContentCalendar = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
  });

  useEffect(() => {
    if (user) {
      const unsubscribe = getContentPosts(user.uid, (data) => {
        setPosts(data);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const getWeekDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(currentWeekStart);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const weekDays = getWeekDays();

  const getPostsForDay = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return posts.filter(p => p.scheduledDate === dateStr);
  };

  const handleStatusChange = async (postId: string, currentStatus: string) => {
    const statuses = ['Draft', 'Approved', 'Scheduled', 'Posted'];
    const nextStatus = statuses[(statuses.indexOf(currentStatus) + 1) % statuses.length];
    await updateContentPost(postId, { status: nextStatus });
  };

  const handleDelete = async (postId: string) => {
    if (confirm('Delete this post?')) {
      await deleteContentPost(postId);
    }
  };

  const handleCopy = (post: any) => {
    navigator.clipboard.writeText(post.content);
    setCopiedId(post.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="space-y-1">
          <CardTitle className="text-lg flex items-center gap-2 text-white">
            <CalendarIcon className="w-5 h-5 text-blue-500" />
            Weekly Content Calendar
          </CardTitle>
          <CardDescription className="text-white/60">
            Drag and drop posts to schedule your week.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="border-white/10 text-white hover:bg-white/5 h-8 w-8">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-xs font-bold text-white/40 uppercase tracking-widest px-2">
            {weekDays[0].toLocaleDateString([], { month: 'short', day: 'numeric' })} - {weekDays[6].toLocaleDateString([], { month: 'short', day: 'numeric' })}
          </span>
          <Button variant="outline" size="icon" className="border-white/10 text-white hover:bg-white/5 h-8 w-8">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-4">
          {weekDays.map((date, idx) => {
            const dayPosts = getPostsForDay(date);
            const isToday = new Date().toISOString().split('T')[0] === date.toISOString().split('T')[0];

            return (
              <div key={idx} className="space-y-3">
                <div className="flex flex-col items-center gap-1">
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-widest",
                    isToday ? "text-blue-400" : "text-white/20"
                  )}>
                    {DAYS[idx]}
                  </span>
                  <span className={cn(
                    "w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold",
                    isToday ? "bg-blue-500 text-white" : "text-white/40"
                  )}>
                    {date.getDate()}
                  </span>
                </div>

                <div className="min-h-[200px] bg-white/5 rounded-2xl p-2 border border-white/5 space-y-2">
                  <AnimatePresence mode="popLayout">
                    {dayPosts.map((post) => (
                      <motion.div
                        key={post.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="group relative bg-[#0a0a0a] border border-white/5 rounded-xl p-3 hover:border-blue-500/30 transition-all cursor-pointer"
                        onClick={() => handleStatusChange(post.id, post.status)}
                      >
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className={cn("text-[8px] px-1.5 py-0 h-4 uppercase tracking-tighter", STATUS_COLORS[post.status as keyof typeof STATUS_COLORS])}>
                              {post.status}
                            </Badge>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleCopy(post); }}
                                className="text-white/10 hover:text-blue-400 transition-all"
                                title="Copy for LinkedIn"
                              >
                                {copiedId === post.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleDelete(post.id); }}
                                className="text-white/10 hover:text-red-400 transition-all"
                                title="Delete"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                            {post.format}
                          </p>
                          <p className="text-[11px] text-white/70 line-clamp-3 leading-relaxed">
                            {post.content.split('\n')[0]}
                          </p>
                          {post.voiceScore && (
                            <div className="flex items-center gap-1 pt-1">
                              <div className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                post.voiceScore >= 7 ? "bg-emerald-500" : "bg-red-500"
                              )} />
                              <span className="text-[8px] font-bold text-white/20 uppercase">
                                Voice: {post.voiceScore}/10
                              </span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {dayPosts.length === 0 && (
                    <div className="h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-6 h-6 rounded-lg border border-dashed border-white/10 flex items-center justify-center">
                        <Plus className="w-3 h-3 text-white/10" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
