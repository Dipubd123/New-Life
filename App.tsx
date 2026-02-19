
import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Zap, 
  Gift, 
  MessageCircle, 
  Users, 
  Headset, 
  Lock,
  X,
  Send,
  Loader2,
  RotateCcw,
  TrendingUp,
  Trophy,
  History
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const CHAT_STORAGE_KEY = 'heybet88_chat_history_v2';

const QUICK_REPLIES = [
  "কিভাবে শুরু করব?",
  "বোনাস অফারগুলো কি?",
  "ডিপোজিট ও উইথড্র নিয়ম",
  "সরাসরি এজেন্টের সাথে কথা"
];

const INITIAL_WINNERS = [
  { id: 1, name: "S***l", amount: "৳৫,০০০", game: "Roulette", time: "just now", color: "from-blue-600/20" },
  { id: 2, name: "R***t", amount: "৳১২,২০০", game: "Slots", time: "2 mins ago", color: "from-emerald-600/20" },
  { id: 3, name: "M***n", amount: "৳৮,৫০০", game: "Baccarat", time: "5 mins ago", color: "from-purple-600/20" },
  { id: 4, name: "K***m", amount: "৳২০,০০০", game: "Dragon Tiger", time: "8 mins ago", color: "from-red-600/20" },
  { id: 5, name: "A***f", amount: "৳৩,০০০", game: "Poker", time: "10 mins ago", color: "from-amber-600/20" },
];

const GAMES = ["Roulette", "Slots", "Baccarat", "Dragon Tiger", "Poker", "Crazy Time", "Blackjack"];
const NAMES = ["R***n", "A***k", "J***y", "P***l", "N***m", "T***r", "S***f"];

const App: React.FC = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'agent', text: string}[]>(() => {
    const saved = localStorage.getItem(CHAT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [
      { role: 'agent', text: 'স্বাগতম! আমি HeyBet88 সাপোর্ট থেকে বলছি। আমি আপনাকে কীভাবে সাহায্য করতে পারি?' }
    ];
  });
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [winners, setWinners] = useState(INITIAL_WINNERS);
  const [timeContext, setTimeContext] = useState<'morning' | 'afternoon' | 'evening' | 'night'>('night');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Mouse tracking for background
  const handleMouseMove = (e: React.MouseEvent) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    document.documentElement.style.setProperty('--mouse-x', `${x}%`);
    document.documentElement.style.setProperty('--mouse-y', `${y}%`);
  };

  // Determine time of day for context
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) setTimeContext('morning');
    else if (hour >= 12 && hour < 18) setTimeContext('afternoon');
    else if (hour >= 18 && hour < 22) setTimeContext('evening');
    else setTimeContext('night');
  }, []);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isTyping]);

  // Persist chat to local storage
  useEffect(() => {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatMessages));
  }, [chatMessages]);

  // Simulate real-time winners
  useEffect(() => {
    const interval = setInterval(() => {
      const newWinner = {
        id: Date.now(),
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        amount: `৳${(Math.floor(Math.random() * 50) + 1) * 500}`,
        game: GAMES[Math.floor(Math.random() * GAMES.length)],
        time: "just now",
        color: ["from-blue-600/20", "from-emerald-600/20", "from-purple-600/20", "from-red-600/20", "from-amber-600/20"][Math.floor(Math.random() * 5)]
      };
      setWinners(prev => [newWinner, ...prev.slice(0, 4)]);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleSendMessage = async (textOverride?: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const messageToSend = textOverride || userInput;
    if (!messageToSend.trim()) return;

    const currentMsg = messageToSend;
    setChatMessages(prev => [...prev, { role: 'user', text: currentMsg }]);
    setUserInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `ইউজারের মেসেজ: ${currentMsg}`,
        config: {
          systemInstruction: "You are an elite casino host for HeyBet88. Be high-energy, helpful, and use Bangla. Encourage registration via the gold buttons. If they ask about money, emphasize fast payouts via bKash/Nagad. WhatsApp: +8801343604123.",
        }
      });
      
      const agentText = response.text || "দুঃখিত, আমি এই মুহূর্তে আপনার মেসেজটি বুঝতে পারছি না। দয়া করে আবার বলুন।";
      setChatMessages(prev => [...prev, { role: 'agent', text: agentText }]);
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'agent', text: "সার্ভারে কিছুটা সমস্যা হচ্ছে, দয়া করে সরাসরি হোয়াটসঅ্যাপে যোগাযোগ করুন।" }]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    const defaultChat = [{ role: 'agent', text: 'স্বাগতম! আমি HeyBet88 সাপোর্ট থেকে বলছি। আমি আপনাকে কীভাবে সাহায্য করতে পারি?' }];
    setChatMessages(defaultChat);
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(defaultChat));
  };

  // Adjust particle count based on time context (Higher density at night/evening)
  const particleCount = timeContext === 'night' || timeContext === 'evening' ? 40 : 20;

  return (
    <div 
      onMouseMove={handleMouseMove}
      className={`min-h-screen relative bg-pattern selection:bg-gold-primary selection:text-black bg-${timeContext}`}
    >
      {/* Background Lighting Effects Layers */}
      <div className="bg-sweep-1" />
      <div className="bg-sweep-2" />
      
      {/* Dynamic Glow Particles - Density based on time context */}
      {[...Array(particleCount)].map((_, i) => (
        <div 
          key={i} 
          className="particle"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 110 + 10}%`,
            width: `${Math.random() * 8 + 3}px`,
            height: `${Math.random() * 8 + 3}px`,
            animation: `float-particle ${Math.random() * 15 + 10}s infinite linear`,
            animationDelay: `${Math.random() * 10}s`,
            opacity: Math.random() * 0.3 + 0.1
          }}
        />
      ))}

      {/* Live Winners Ticker */}
      <div className="ticker-container z-[60] sticky top-0 md:relative">
        <div className="flex items-center">
          <div className="hidden md:flex items-center gap-2 bg-red-600 px-3 py-1 mr-4 rounded shadow-lg animate-pulse z-10">
            <div className="w-2 h-2 bg-white rounded-full" />
            <span className="text-white font-black text-[10px] uppercase tracking-tighter">Live Win</span>
          </div>
          <div className="ticker-content flex items-center whitespace-nowrap">
            {[...winners, ...winners].map((winner, idx) => (
              <div key={`${winner.id}-${idx}`} className="inline-flex items-center gap-2 px-6 border-r border-white/5 last:border-0">
                <span className="text-gold-light font-black text-[11px] md:text-sm">🔥 {winner.name}</span>
                <span className="text-white text-[10px] md:text-xs font-bold uppercase tracking-widest opacity-60">Won</span>
                <span className="text-green-400 font-mono font-black text-[11px] md:text-sm drop-shadow-[0_0_8px_rgba(74,222,128,0.4)]">{winner.amount}</span>
                <span className="text-gray-500 text-[10px] md:text-xs">on {winner.game}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Section - Abstract Dynamic Background only */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden pt-12">
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-black/30 to-black" />

        <div className="relative z-20 text-center max-w-5xl px-4 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-gold-primary bg-gold-primary/10 mb-8 backdrop-blur-md animate-bounce shadow-[0_0_20px_rgba(212,175,55,0.3)]">
            <Trophy className="w-4 h-4 text-gold-light" />
            <span className="text-gold-light font-bold tracking-widest text-xs md:text-sm uppercase">সেরা অনলাইন গেমিং প্ল্যাটফর্ম</span>
          </div>
          
          <h1 className="hero-title text-4xl md:text-8xl font-black mb-6 gold-gradient-text leading-[1.1]">
            🎰 এখনই জয়েন করুন <br className="hidden md:block" /> ও বিশাল বোনাস নিন!
          </h1>

          {/* Main Register Button with Shine and Glow */}
          <div className="mb-10 flex justify-center">
            <a 
              href="https://heybet88.com/bd/bn"
              target="_blank"
              rel="noopener noreferrer"
              className="gold-button register-glow button-shine px-8 md:px-14 py-4 md:py-6 rounded-2xl text-black font-extrabold text-xl md:text-3xl flex items-center gap-3 transform hover:scale-110 transition-all border-2 border-white/20 shadow-[0_0_50px_rgba(212,175,55,0.4)]"
            >
              🚀 এখনই রেজিস্টার করুন
            </a>
          </div>
          
          <p className="text-lg md:text-3xl text-gray-200 mb-12 max-w-3xl mx-auto leading-relaxed font-semibold">
            🔥 বিশ্বস্ত প্ল্যাটফর্ম | ১ মিনিটে পেমেন্ট | ২৪/৭ সাপোর্ট <br />
            <span className="text-gold-light text-2xl md:text-4xl mt-4 block animate-pulse">💰 আপনার ভাগ্য পরিবর্তনের সময় এখন!</span>
          </p>
        </div>
      </section>

      {/* Dynamic Trust Section */}
      <div className="relative z-30 -mt-24 max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
        {[
          { icon: <Users className="w-8 h-8" />, label: 'সক্রিয় ইউজার', count: '৫০,০০০+', color: 'text-blue-400' },
          { icon: <TrendingUp className="w-8 h-8" />, label: 'দৈনিক উইন রেট', count: '৯৮%', color: 'text-green-400' },
          { icon: <Zap className="w-8 h-8" />, label: 'পেমেন্ট সময়', count: '১ মিনিট', color: 'text-yellow-400' },
          { icon: <Lock className="w-8 h-8" />, label: 'সিকিউরিটি', count: '১০০%', color: 'text-red-400' },
        ].map((item, idx) => (
          <div key={idx} className="glass-card p-4 md:p-8 rounded-3xl text-center border-t-4 border-gold-primary overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
            <div className={`mb-3 flex justify-center ${item.color}`}>{item.icon}</div>
            <p className="text-gray-400 text-xs md:text-sm font-bold uppercase tracking-tighter mb-1">{item.label}</p>
            <h3 className="text-xl md:text-3xl font-black text-white">{item.count}</h3>
          </div>
        ))}
      </div>

      {/* Real-time Winners Feed Section */}
      <section className="py-24 px-4 max-w-6xl mx-auto relative overflow-hidden">
        <div className="absolute -left-20 top-20 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute -right-20 bottom-20 w-96 h-96 bg-gold-primary/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-gold-primary/20 rounded-2xl shadow-[0_0_20px_rgba(212,175,55,0.2)]">
               <History className="w-8 h-8 text-gold-primary animate-spin-slow" />
             </div>
             <h2 className="text-3xl md:text-5xl font-black text-white">লাইভ <span className="gold-gradient-text">বিজয়ীরা</span></h2>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 rounded-full border border-green-500/20">
             <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
             <span className="text-green-500 text-xs md:text-sm font-bold uppercase tracking-widest">লাইভ আপডেট</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {winners.map((winner) => (
            <div 
              key={winner.id} 
              className={`glass-card p-6 rounded-[2.5rem] border-l-4 border-gold-primary bg-gradient-to-br ${winner.color} to-transparent animate-fade-in-up transform transition-all duration-700 hover:scale-105`}
            >
              <div className="flex flex-col gap-1">
                <span className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">{winner.game}</span>
                <span className="text-white font-black text-xl">{winner.name}</span>
                <span className="text-gold-light font-black text-2xl mt-2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]">{winner.amount}</span>
                <div className="mt-4 flex items-center justify-between">
                   <span className="text-gray-500 text-[10px] font-bold italic">{winner.time}</span>
                   <div className="px-2 py-1 bg-gold-primary/30 rounded-lg text-[10px] text-gold-light font-black border border-gold-primary/20">JACKPOT</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-4 max-w-7xl mx-auto relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-crimson-vibrant/5 blur-[120px] rounded-full pointer-events-none" />
        
        <h2 className="text-4xl md:text-6xl font-black text-center mb-20 text-white leading-tight">
          আমাদের <span className="gold-gradient-text">প্রিমিয়াম</span> সুবিধাসমূহ
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            { 
              icon: <ShieldCheck className="w-16 h-16" />, 
              title: 'নিরাপদ গেমিং', 
              desc: 'বিশ্বমানের এনক্রিপশন ও সিকিউরিটি প্রোটোকল আপনার ডেটা রাখে সম্পূর্ণ গোপন।',
              color: 'from-blue-900/40'
            },
            { 
              icon: <Zap className="w-16 h-16" />, 
              title: 'সুপার ফাস্ট ট্রানজ্যাকশন', 
              desc: 'বিকাশ ও নগদে ডিপোজিট ও উইথড্র করুন চোখের পলকেই, কোনো অতিরিক্ত ফি ছাড়াই।',
              color: 'from-amber-900/40'
            },
            { 
              icon: <Gift className="w-16 h-16" />, 
              title: 'আনলিমিটেড বোনাস', 
              desc: 'রোজ থাকছে রিবেট, উইকলি ক্যাশব্যাক এবং নতুন মেম্বারদের জন্য ৩০০% পর্যন্ত বোনাস!',
              color: 'from-purple-900/40'
            }
          ].map((feature, idx) => (
            <div key={idx} className={`glass-card p-12 rounded-[3rem] group text-center hover:scale-105 transition-all duration-500 bg-gradient-to-b ${feature.color} to-black/20 overflow-hidden relative`}>
              <div className="mb-8 p-6 rounded-3xl bg-gradient-to-br from-gold-primary/20 to-transparent text-gold-primary inline-block shadow-lg">
                {feature.icon}
              </div>
              <h3 className="text-3xl font-black mb-6 text-white group-hover:text-gold-light transition-colors">{feature.title}</h3>
              <p className="text-gray-400 leading-relaxed text-lg">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Floating Buttons */}
      <div className="fixed bottom-8 right-6 z-[100] flex flex-col gap-5">
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-16 h-16 md:w-20 md:h-20 bg-gold-primary text-black rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(212,175,55,0.6)] hover:scale-110 transition-all border-4 border-black animate-float button-shine"
        >
          <MessageCircle className="w-10 h-10" />
        </button>

        <a 
          href="https://wa.me/8801343604123"
          target="_blank"
          rel="noopener noreferrer"
          className="w-16 h-16 md:w-20 md:h-20 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(37,211,102,0.6)] hover:scale-110 transition-all border-4 border-black animate-pulse-gold group relative button-shine"
        >
          <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" className="w-10 h-10" alt="WhatsApp" />
          <div className="absolute right-full mr-6 bg-black border border-gold-primary/30 text-gold-light text-sm px-4 py-2 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity hidden md:block">
            সরাসরি এজেন্টের সাথে কথা বলুন
          </div>
        </a>
      </div>

      {/* Live Chat Window */}
      {isChatOpen && (
        <div className="fixed inset-0 md:inset-auto md:bottom-32 md:right-8 w-full md:w-[450px] h-full md:h-[650px] glass-card md:rounded-[40px] z-[110] shadow-2xl overflow-hidden flex flex-col bg-gray-950 animate-slide-up">
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-gold-primary to-gold-light p-6 flex justify-between items-center shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10 animate-pulse pointer-events-none" />
            <div className="flex items-center gap-4 relative z-10">
              <div className="relative">
                <div className="w-14 h-14 bg-black rounded-full flex items-center justify-center text-gold-primary border-2 border-white/20 overflow-hidden shadow-xl">
                   <div className="w-full h-full flex items-center justify-center font-bold text-black bg-white/50">HB</div>
                </div>
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-4 border-black animate-pulse shadow-[0_0_10px_#22c55e]" />
              </div>
              <div>
                <span className="text-black font-black text-xl block leading-none tracking-tight">HeyBet88 সাপোর্ট</span>
                <span className="text-black/70 text-sm font-bold">সারাহ আপনার জন্য অনলাইনে আছে</span>
              </div>
            </div>
            <div className="flex items-center gap-3 relative z-10">
              <button onClick={clearChat} className="text-black hover:bg-black/10 rounded-full p-2.5 transition-colors"><RotateCcw className="w-6 h-6" /></button>
              <button onClick={() => setIsChatOpen(false)} className="text-black hover:bg-black/10 rounded-full p-2.5 transition-colors"><X className="w-8 h-8" /></button>
            </div>
          </div>
          
          {/* Messages */}
          <div className="flex-grow overflow-y-auto p-6 space-y-6 scroll-smooth bg-pattern bg-black/40">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-5 rounded-3xl text-sm md:text-base shadow-xl ${
                  msg.role === 'user' 
                  ? 'bg-gold-primary text-black rounded-tr-none font-bold shadow-[0_4px_15px_rgba(212,175,55,0.3)]' 
                  : 'bg-gray-900/90 text-white rounded-tl-none border border-gold-primary/20 leading-relaxed backdrop-blur-md'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-900/90 p-5 rounded-3xl rounded-tl-none flex gap-2 border border-white/5 backdrop-blur-md">
                  <div className="w-2 h-2 bg-gold-primary rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gold-primary rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-gold-primary rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Interaction Zone */}
          <div className="p-6 bg-black/80 backdrop-blur-2xl border-t border-white/5">
            {!isTyping && (
              <div className="flex flex-wrap gap-2 mb-4">
                {QUICK_REPLIES.map((reply, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(reply)}
                    className="button-shine text-xs md:text-sm bg-gold-primary/10 hover:bg-gold-primary hover:text-black border border-gold-primary/30 text-gold-light px-5 py-2.5 rounded-full transition-all active:scale-95 font-bold whitespace-nowrap"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={(e) => handleSendMessage(undefined, e)} className="flex gap-3">
              <input 
                type="text" 
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="এজেন্টকে লিখুন..."
                className="flex-grow bg-gray-900/70 border border-white/10 rounded-2xl px-6 py-4 text-base focus:outline-none focus:border-gold-primary transition-all text-white placeholder:text-gray-600 shadow-inner"
              />
              <button 
                type="submit" 
                disabled={!userInput.trim() || isTyping}
                className="button-shine bg-gold-primary px-6 py-4 rounded-2xl text-black hover:scale-105 transition-transform disabled:opacity-50 shadow-[0_0_20px_rgba(212,175,55,0.4)]"
              >
                <Send className="w-7 h-7" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modern Footer */}
      <footer className="py-20 border-t border-white/5 relative z-10 bg-black">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <div>
             <h2 className="text-3xl font-black gold-gradient-text mb-6 tracking-tighter">HeyBet88</h2>
             <p className="text-gray-500 leading-relaxed italic">২০১৫ সাল থেকে বিশ্বস্ততার সাথে সেবা দিয়ে যাচ্ছে। এশিয়ার এক নম্বর অনলাইন গেমিং প্ল্যাটফর্ম।</p>
          </div>
          <div className="flex flex-col gap-4">
             <h4 className="text-white font-black uppercase tracking-widest text-sm">পেমেন্ট মেথড</h4>
             <div className="flex justify-center md:justify-start gap-6 grayscale hover:grayscale-0 transition-all opacity-70">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Nagad_Logo.svg/1200px-Nagad_Logo.svg.png" className="h-10 object-contain drop-shadow-lg" alt="Nagad" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Bkash_logo.svg/2560px-Bkash_logo.svg.png" className="h-10 object-contain drop-shadow-lg" alt="bKash" />
             </div>
          </div>
          <div>
             <h4 className="text-white font-black uppercase tracking-widest text-sm mb-6">নিরাপত্তা সনদ</h4>
             <div className="flex justify-center md:justify-start gap-6 text-gray-400">
                <ShieldCheck className="w-12 h-12 text-gold-primary drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]" />
                <Lock className="w-12 h-12 text-gold-primary drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]" />
             </div>
          </div>
        </div>
        <div className="mt-20 pt-8 border-t border-white/5 text-center text-gray-600 text-sm max-w-4xl mx-auto px-6 leading-relaxed">
          © ২০২৫ HeyBet88 Official. গেমিং আসক্তি বিপজ্জনক হতে পারে, দয়া করে দায়িত্বশীলভাবে খেলুন। ১৮+ বয়সের নিচে খেলা নিষেধ।
        </div>
      </footer>
    </div>
  );
};

export default App;
