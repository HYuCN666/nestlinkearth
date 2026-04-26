/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bird, Fish, Leaf, Send, Sparkles, Map, Heart, Shield, Globe, ArrowRight } from 'lucide-react';

// --- Canvas Visualizer Component ---
const WildlifeVisualizer = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width: number;
    let height: number;

    const resize = () => {
      const container = canvas.parentElement;
      if (container) {
        width = container.clientWidth;
        height = container.clientHeight;
        canvas.width = width * window.devicePixelRatio;
        canvas.height = height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      }
    };

    window.addEventListener('resize', resize);
    resize();

    interface Trajectory {
      points: { x: number; y: number }[];
      progress: number;
      speed: number;
      color: string;
      icon: 'bird' | 'fish' | 'elephant';
      thickness: number;
    }

    const trajectories: Trajectory[] = [
      { points: [], progress: 0, speed: 0.002, color: '#FBC02D', icon: 'bird', thickness: 2 },
      { points: [], progress: 0, speed: 0.0015, color: '#00ACC1', icon: 'fish', thickness: 3 },
      { points: [], progress: 0.5, speed: 0.001, color: '#4CAF50', icon: 'elephant', thickness: 2.5 },
      { points: [], progress: 0.3, speed: 0.0025, color: '#FBC02D', icon: 'bird', thickness: 1.5 },
    ];

    // Generate random control points for paths
    trajectories.forEach(t => {
      for (let i = 0; i < 5; i++) {
        t.points.push({
          x: Math.random() * width,
          y: Math.random() * height
        });
      }
    });

    const getBezierPoint = (pts: { x: number; y: number }[], t: number) => {
      // Simplified bezier for 5 points
      const n = pts.length - 1;
      let x = 0;
      let y = 0;
      for (let i = 0; i <= n; i++) {
        const binom = factorial(n) / (factorial(i) * factorial(n - i));
        const coeff = binom * Math.pow(1 - t, n - i) * Math.pow(t, i);
        x += coeff * pts[i].x;
        y += coeff * pts[i].y;
      }
      return { x, y };
    };

    function factorial(n: number): number {
      return n <= 1 ? 1 : n * factorial(n - 1);
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw faint globe circle
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) * 0.4;
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(76, 175, 80, 0.1)';
      ctx.lineWidth = 2;
      ctx.stroke();

      trajectories.forEach(t => {
        t.progress += t.speed;
        if (t.progress > 1) t.progress = 0;

        // Draw path
        ctx.beginPath();
        ctx.setLineDash([5, 10]);
        ctx.strokeStyle = t.color + '44'; // Add transparency
        ctx.lineWidth = t.thickness;
        
        ctx.moveTo(t.points[0].x, t.points[0].y);
        for(let i=0.01; i <= 1; i += 0.01) {
          const p = getBezierPoint(t.points, i);
          ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw active head
        const currentPos = getBezierPoint(t.points, t.progress);
        ctx.beginPath();
        ctx.arc(currentPos.x, currentPos.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = t.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = t.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full opacity-60" />;
};

// --- Main App Component ---
export default function App() {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
      setEmail('');
    }, 1500);
  };

  return (
    <div className="min-h-screen font-sans selection:bg-nest-green selection:text-white texture-leaf bg-nest-mint">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-nest-mint/80 backdrop-blur-md border-b border-nest-green/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-nest-green rounded-xl flex items-center justify-center text-white shadow-lg shadow-nest-green/20">
              <Sparkles size={24} />
            </div>
            <span className="text-2xl font-extrabold tracking-tighter text-slate-900">NestLink</span>
          </div>
          <button 
            onClick={() => {
              document.getElementById('cta-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-nest-teal hover:bg-nest-teal/90 text-white px-6 py-2.5 rounded-full font-bold text-sm shadow-md transition-all hover:scale-105 active:scale-95"
          >
            Join Waitlist
          </button>
        </div>
      </header>

      <main className="pt-20">
        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-6 text-center overflow-hidden">
          <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
            <div className="w-[800px] h-[800px] bg-nest-green/5 rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[600px] max-w-4xl">
              <WildlifeVisualizer />
            </div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 bg-white/50 backdrop-blur-sm border border-nest-green/20 px-4 py-1.5 rounded-full text-nest-green font-bold text-xs uppercase tracking-widest mb-8">
              <Globe size={14} />
              <span>Global Wildlife Conservation</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-[1.1] mb-8 tracking-tight">
              Wear the Pulse of the Wild. <br />
              <span className="text-nest-green italic font-serif">Shield a Future.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 font-serif max-w-2xl mx-auto mb-10 leading-relaxed">
              Track epic migrations across Sea, Land, and Air. Every purchase funds safe education for girls in rural valleys, creating a sanctuary for all life.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => document.getElementById('cta-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="group relative bg-nest-amber text-slate-900 px-10 py-5 rounded-2xl font-bold text-lg shadow-xl shadow-nest-amber/20 hover:scale-105 transition-all group overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Get Early Access <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </button>
              <button 
                onClick={() => document.getElementById('story-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white/50 hover:bg-white text-slate-700 px-8 py-5 rounded-2xl font-bold text-lg border border-slate-200 transition-all hover:border-nest-green/30"
              >
                Our Story
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 hidden md:flex items-center gap-8 text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]"
          >
            <div className="flex items-center gap-2"><Bird size={14} /> Air Migration</div>
            <div className="flex items-center gap-2"><Fish size={14} /> Marine Life</div>
            <div className="flex items-center gap-2"><Leaf size={14} /> Terrestrial</div>
          </motion.div>
        </section>

        {/* Story Section */}
        <section id="story-section" className="py-32 px-6 bg-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="space-y-8"
              >
                <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">
                  A World Without Borders: <br />
                  <span className="text-nest-teal">Our Expanded Mission</span>
                </h2>
                <div className="space-y-6 text-lg text-slate-600 font-serif leading-relaxed">
                  <p>
                    NestLink began in a quiet valley in Hunan. Our founder, **Ian**, just 14 years old, watched the migrations overhead and realized that borders are a human invention. Wildlife knows no boundaries—and neither should a girl's potential.
                  </p>
                  <p>
                    What started as bird tracking has grown into a global pulse-monitor for the wild. From the deep ridges of the ocean to the peaks of the land, NestLink tracks it all.
                  </p>
                  <p className="bg-nest-mint p-6 rounded-2xl border-l-4 border-nest-green italic">
                    "Every creature needs a nest—a place of safety and growth. By protecting the wild, we build the 'Nest' for girls' safety and education in our rural valleys." — Ian
                  </p>
                </div>
              </motion.div>

              <div className="grid grid-cols-2 gap-6">
                {[
                  { icon: <Map className="text-nest-amber" />, title: "Live Tracking", desc: "Real-time migration data on your wrist." },
                  { icon: <Heart className="text-nest-teal" />, title: "Girls' Education", desc: "Funding safety & schools in rural China." },
                  { icon: <Shield className="text-nest-green" />, title: "Bio-Preserve", desc: "Collaborating with local rangers worldwide." },
                  { icon: <Globe className="text-nest-stone" />, title: "Open Sky", desc: "Transparency from data to donation." },
                ].map((item, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-6 rounded-3xl bg-nest-mint/50 border border-nest-green/10 hover:shadow-xl hover:shadow-nest-green/5 transition-all"
                  >
                    <div className="mb-4">{item.icon}</div>
                    <h3 className="font-bold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-sm text-slate-500 font-serif leading-snug">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section id="cta-section" className="py-32 px-6 organic-gradient relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-nest-green/20 to-transparent" />
          
          <div className="max-w-3xl mx-auto text-center relative z-10">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="bg-white p-8 md:p-16 rounded-[3rem] shadow-2xl shadow-nest-green/10 border border-white"
            >
              <h2 className="text-4xl font-extrabold text-slate-900 mb-6">Join the First 100</h2>
              <p className="text-slate-600 mb-10 text-lg font-serif">
                Be part of our foundation. Only 100 spots remain for the <span className="text-nest-green font-bold italic">Digital Founder Certificate</span> featuring a unique personal ID and Ian's signature.
              </p>

              <AnimatePresence mode="wait">
                {!isSubmitted ? (
                  <motion.form 
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="flex flex-col md:flex-row gap-4 max-w-xl mx-auto"
                  >
                    <input 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email to join the waitlist"
                      required
                      className="flex-1 bg-nest-mint/50 border-2 border-transparent focus:border-nest-green/30 focus:bg-white px-6 py-4 rounded-2xl outline-none transition-all font-serif italic text-lg"
                    />
                    <button 
                      type="submit"
                      disabled={isLoading}
                      className="bg-nest-green hover:bg-nest-green/90 disabled:opacity-70 text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-nest-green/20 transition-all hover:scale-105"
                    >
                      {isLoading ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>Reserve Spot <Send size={18} /></>
                      )}
                    </button>
                  </motion.form>
                ) : (
                  <motion.div 
                    key="success"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-4"
                  >
                    <div className="w-16 h-16 bg-nest-green/10 text-nest-green rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                      <Sparkles size={32} />
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-900 mb-2">You're on the list!</h3>
                    <p className="text-slate-500 font-serif">Check your inbox for your digital certificate invitation.</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="mt-8 text-xs text-slate-400 font-medium uppercase tracking-widest flex items-center justify-center gap-2">
                <Shield size={12} className="text-nest-teal" /> Zero Spam. Only the Pulse of the Wild.
              </p>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-nest-green/10 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-nest-green rounded-lg flex items-center justify-center text-white text-[10px]">
              <Sparkles size={12} />
            </div>
            <span className="font-bold text-slate-900">NestLink Project</span>
          </div>
          <p className="text-slate-400 text-sm font-medium">© 2026 — Hunan to the World.</p>
        </div>
      </footer>
    </div>
  );
}
