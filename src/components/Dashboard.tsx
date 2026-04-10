import React, { useEffect, useState } from 'react';
import { getLeads } from '@/lib/firestore-service';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  Target, 
  ArrowUpRight, 
  ArrowDownRight,
  Zap,
  Activity,
  Briefcase
} from 'lucide-react';
import { motion } from 'motion/react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      const unsubscribe = getLeads(user.uid, (data) => {
        setLeads(data);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const totalValue = leads.reduce((acc, lead) => acc + (lead.estimatedValue || 0), 0);
  const hotLeads = leads.filter(l => l.score > 85).length;
  const conversionRate = leads.length > 0 
    ? ((leads.filter(l => l.status === 'converted').length / leads.length) * 100).toFixed(1) 
    : 0;

  const pipelineData = [
    { name: 'New', count: leads.filter(l => l.status === 'new').length },
    { name: 'Contacted', count: leads.filter(l => l.status === 'contacted').length },
    { name: 'Replied', count: leads.filter(l => l.status === 'replied').length },
    { name: 'Converted', count: leads.filter(l => l.status === 'converted').length },
  ];

  const serviceData = [
    { name: 'Portfolio', value: leads.filter(l => l.service === 'portfolio').length },
    { name: 'AI', value: leads.filter(l => l.service === 'ai').length },
    { name: 'DevOps', value: leads.filter(l => l.service === 'devops').length },
    { name: 'MCP', value: leads.filter(l => l.service === 'mcp').length },
  ].filter(d => d.value > 0);

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'];

  const stats = [
    { 
      label: 'Total Pipeline', 
      value: `₹${(totalValue / 100000).toFixed(2)}L`, 
      icon: DollarSign, 
      color: 'text-blue-500', 
      bg: 'bg-blue-500/10',
      trend: '+12.5%',
      trendUp: true
    },
    { 
      label: 'Active Leads', 
      value: leads.length, 
      icon: Users, 
      color: 'text-purple-500', 
      bg: 'bg-purple-500/10',
      trend: '+4',
      trendUp: true
    },
    { 
      label: 'Hot Opportunities', 
      value: hotLeads, 
      icon: Target, 
      color: 'text-orange-500', 
      bg: 'bg-orange-500/10',
      trend: 'High Intent',
      trendUp: true
    },
    { 
      label: 'Conversion Rate', 
      value: `${conversionRate}%`, 
      icon: TrendingUp, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-500/10',
      trend: '+2.1%',
      trendUp: true
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/[0.07] transition-all group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-bold ${stat.trendUp ? 'text-emerald-400' : 'text-red-400'}`}>
                    {stat.trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {stat.trend}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-white/40">{stat.label}</p>
                  <h3 className="text-2xl font-bold text-white tracking-tight">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pipeline Chart */}
        <Card className="lg:col-span-2 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg text-white">Pipeline Distribution</CardTitle>
              <CardDescription className="text-white/40">Lead volume across different stages</CardDescription>
            </div>
            <Activity className="w-5 h-5 text-blue-500" />
          </CardHeader>
          <CardContent className="h-[350px] w-full pt-4 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#ffffff40" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#ffffff40" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar 
                  dataKey="count" 
                  fill="url(#barGradient)" 
                  radius={[6, 6, 0, 0]} 
                  barSize={40}
                />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.3} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Service Mix */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg text-white">Service Mix</CardTitle>
              <CardDescription className="text-white/40">Revenue distribution by service</CardDescription>
            </div>
            <Briefcase className="w-5 h-5 text-purple-500" />
          </CardHeader>
          <CardContent className="h-[350px] w-full flex flex-col items-center justify-center min-h-0">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={serviceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {serviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-4 mt-4 w-full px-4">
              {serviceData.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="text-xs text-white/60 font-medium">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity / Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-lg text-white">Sales Forecasting</CardTitle>
            <CardDescription className="text-white/40">Projected revenue based on current pipeline</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] w-full pt-4 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pipelineData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff20" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                />
                <Area type="monotone" dataKey="count" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-lg text-white">Agency Growth</CardTitle>
            <CardDescription className="text-white/40">Key performance indicators for Anteratic Solutions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              {[
                { label: 'Lead Quality Score', value: 88, color: 'bg-blue-500' },
                { label: 'Outreach Efficiency', value: 72, color: 'bg-purple-500' },
                { label: 'Market Penetration', value: 45, color: 'bg-orange-500' },
              ].map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-white/60">{item.label}</span>
                    <span className="text-white">{item.value}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 1, delay: 0.5 + idx * 0.1 }}
                      className={`h-full ${item.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">AI Insight</p>
                <p className="text-sm text-white/80">Your "AI Consultancy" service has the highest conversion potential this week.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
