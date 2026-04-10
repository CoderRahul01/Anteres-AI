import React from 'react';
import { loginWithGoogle } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Zap, Shield, Globe, Rocket } from 'lucide-react';
import { motion } from 'motion/react';

export const Login = () => {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-12 relative z-10"
      >
        <div className="text-center space-y-6">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl mx-auto flex items-center justify-center shadow-2xl shadow-blue-500/20"
          >
            <Zap className="w-10 h-10 text-white fill-white" />
          </motion.div>
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40">
              LeadForge
            </h1>
            <p className="text-white/40 font-medium tracking-widest uppercase text-xs">
              Anteratic Solutions Intelligence
            </p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 p-8 rounded-[32px] backdrop-blur-2xl space-y-8 shadow-2xl">
          <div className="space-y-2 text-center">
            <h2 className="text-xl font-bold">Agency Portal</h2>
            <p className="text-sm text-white/40">Sign in to manage your global creative portfolio and AI services business.</p>
          </div>

          <Button 
            onClick={loginWithGoogle}
            className="w-full bg-white text-black hover:bg-white/90 py-7 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            Continue with Google
          </Button>

          <div className="grid grid-cols-3 gap-4 pt-4">
            {[
              { icon: Shield, label: 'Secure' },
              { icon: Globe, label: 'Global' },
              { icon: Rocket, label: 'Scale' }
            ].map((item, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5">
                  <item.icon className="w-4 h-4 text-white/40" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/20">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-white/20 font-medium">
          By continuing, you agree to Anteratic's Terms of Service and Privacy Policy.
        </p>
      </motion.div>

      {/* Footer Branding */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/10">
          Powered by Hugging Face Intelligence
        </p>
      </div>
    </div>
  );
};
