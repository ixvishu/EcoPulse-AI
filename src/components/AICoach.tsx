'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Mic, MicOff, Volume2, VolumeX, Sparkles, HelpCircle } from 'lucide-react';
import { mockDB } from '@/lib/supabase';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
}

export default function AICoach() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Load chat history from mock DB
  useEffect(() => {
    const history = mockDB.getChats();
    const list: Message[] = [];
    history.forEach((chat: any) => {
      if (chat.sender === 'ai') {
        list.push({ id: chat.id, text: chat.message || chat.response, sender: 'ai', timestamp: chat.created_at });
      } else {
        list.push({ id: chat.id + '-u', text: chat.message, sender: 'user', timestamp: chat.created_at });
        if (chat.response) {
          list.push({ id: chat.id + '-a', text: chat.response, sender: 'ai', timestamp: chat.created_at });
        }
      }
    });

    if (list.length === 0) {
      setMessages([
        {
          id: '1',
          text: "Hello! I'm EcoPulse AI, your dedicated Carbon Coach. Ask me how to reduce your transportation emissions, switch to sustainable home energy, start composting, or draft a green lifestyle roadmap!",
          sender: 'ai',
          timestamp: new Date().toISOString()
        }
      ]);
    } else {
      setMessages(list);
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Speech Recognition (Speech-to-Text)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-US';

        rec.onstart = () => setIsListening(true);
        rec.onend = () => setIsListening(false);
        rec.onerror = () => setIsListening(false);
        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputValue(transcript);
        };
        recognitionRef.current = rec;
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in your browser. Please try Chrome or Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  // Text-to-Speech
  const speakText = (text: string) => {
    if (!speechEnabled || typeof window === 'undefined') return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.includes('en') && v.name.includes('Google'));
    if (englishVoice) utterance.voice = englishVoice;
    window.speechSynthesis.speak(utterance);
  };

  const getAIResponse = (userText: string): string => {
    const text = userText.toLowerCase();

    // Contextual queries about footprint/carbon
    if (text.includes('my carbon') || text.includes('my footprint') || text.includes('my balance') || text.includes('net zero') || text.includes('how is my carbon')) {
      const records = mockDB.getCarbonData();
      const certificates = mockDB.getCertificates();
      const user = mockDB.getUser();

      const totalCarbon = records.reduce((acc: number, r: any) => acc + r.footprint_score, 0);
      const totalRetired = certificates.reduce((acc: number, c: any) => acc + c.amount_kg, 0);
      const netBalance = Math.max(0, totalCarbon - totalRetired);

      return `Based on your live profile logs:\n\n• **Gross Footprint:** ${totalCarbon.toLocaleString()} kg CO₂ (accumulated historical emissions).\n• **Carbon Retired:** ${totalRetired.toLocaleString()} kg CO₂ via certified projects.\n• **Net Balance:** ${netBalance.toLocaleString()} kg CO₂.\n• **Eco Credits:** You currently hold ${user.points} redeemable Eco Credits.\n\n${netBalance === 0 ? "You have achieved a **Net Zero Carbon Balance**! Outstanding leadership. 🏆" : "You are well on your way! You can retire more carbon in the **Offsets** tab to bring your Net Balance closer to zero."}`;
    }

    // Contextual queries about certificates
    if (text.includes('certificate') || text.includes('my offset') || text.includes('retired')) {
      const certificates = mockDB.getCertificates();
      if (certificates.length === 0) {
        return "You do not have any registered Carbon Retirement Certificates yet. Head to the **Offsets** tab and retire carbon using your Eco Credits to earn your first certified certificate!";
      }

      const listStr = certificates.map((c: any, index: number) => 
        `${index + 1}. **${c.id}**: Retired **${c.amount_kg} kg** of CO₂ via *${c.project_name}* on ${new Date(c.created_at).toLocaleDateString()} (Hash: ${c.certificate_hash})`
      ).join('\n');

      return `Here is your official Carbon Registry Ledger:\n\n${listStr}\n\nAll certificates are stored securely in your local registry and are ready for validation.`;
    }

    // Contextual queries about goals
    if (text.includes('goal') || text.includes('my target') || text.includes('targets')) {
      const goals = mockDB.getGoals();
      if (goals.length === 0) {
        return "You don't have any active carbon reduction goals set. You can set a goal right from the **Dashboard** panel to stay motivated!";
      }

      const listStr = goals.map((g: any, index: number) => {
        const percent = Math.min(100, Math.round(((g.current_co2 - g.target_co2) / g.current_co2) * 100));
        return `${index + 1}. **${g.title}**\n   Target: ${g.target_co2} kg CO₂ | Mitigated: ${percent > 0 ? percent : 0}%\n   Deadline: ${g.deadline}`;
      }).join('\n\n');

      return `Here are your active environmental targets:\n\n${listStr}\n\nNeed advice on how to hit these deadlines? Let me know which category (transport, energy, or diet) you'd like to work on!`;
    }

    if (text.includes('reduce') || text.includes('lower') || text.includes('how to start')) {
      if (text.includes('transport') || text.includes('car') || text.includes('flight')) {
        return "Here are the top transportation mitigation tips:\n\n• Commuting: Walk/cycle for trips under 5km. Saves up to 200g of CO₂ per kilometer.\n• Public Transit: Opt for trains or buses. It reduces passenger carbon weight by 80%.\n• Flights: Avoid short-haul internal flights; choose high-speed trains where available.";
      }
      if (text.includes('energy') || text.includes('electricity') || text.includes('heat')) {
        return "To reduce your home utility emissions:\n\n• Vampires Loads: Unplug standby chargers (avoids phantom loads that make up 10% of utility bills).\n• LED Bulbs: Replace legacy incandescent bulbs (uses 75% less grid current).\n• Thermostat: Lower temperatures by 1°C in winter; reduces carbon weights immediately.";
      }
      if (text.includes('food') || text.includes('diet') || text.includes('meat')) {
        return "To optimize your food footprint:\n\n• Plant Meals: Declare 2-3 vegetarian/vegan days weekly. Red meat has a 20x higher greenhouse coefficient than grains.\n• Local Sourcing: Buy local seasonal produce to limit 'food miles'.\n• Composting: Avoid organic food landfills, which emit highly toxic methane.";
      }
      return "To start your reduction roadmap, focus on three major pillars:\n\n1. Commutes: Walk/cycle for local trips.\n2. Home Utilities: Unplug idle devices, swap to smart power strips.\n3. Diet: Substitute red meat servings with protein legumes.";
    }

    if (text.includes('compost') || text.includes('recycl') || text.includes('waste')) {
      return "Composting prevents organic matter from decomposing anaerobically in trash dumps, where it creates landfill methane. Always separate clean cardboard, aluminum cans, PET plastic bottles, and organic leftovers for clean cycles.";
    }

    if (text.includes('roadmap') || text.includes('plan') || text.includes('lifestyle')) {
      return "Your personalized 4-Week Reduction Roadmap:\n\n• Week 1: Audit standby power, unplug console grids, swap to LED lights.\n• Week 2: Establish a 3-day vegetarian schedule and begin composting raw scraps.\n• Week 3: Walk or ride bikes for all local commutes under 5km.\n• Week 4: Lower home heating registers by 1-2°C to lock in utility savings.";
    }

    if (text.includes('hi') || text.includes('hello') || text.includes('hey')) {
      return "Hello! I'm EcoPulse AI, your personal Carbon Coach. Let me know which category you want to work on: Transportation, Energy, Food, Waste, or if you'd like a custom 4-Week Roadmap!";
    }

    return "That is an excellent eco question! Broadly, every small change contributes. For instance, cold water washes, line drying clothes instead of machines, and buying durable secondhand garments rather than fast-fashion all significantly reduce your lifecycle carbon emissions. What specific area are you hoping to analyze today?";
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessageText = inputValue;
    const userMsg: Message = {
      id: Math.random().toString(36).substr(2, 9),
      text: userMessageText,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    mockDB.addChat(userMessageText, '', 'user');

    setTimeout(() => {
      const aiText = getAIResponse(userMessageText);
      const aiMsg: Message = {
        id: Math.random().toString(36).substr(2, 9),
        text: aiText,
        sender: 'ai',
        timestamp: new Date().toISOString()
      };

      setIsTyping(false);
      setMessages(prev => [...prev, aiMsg]);
      speakText(aiText);

      mockDB.addChat(aiText, '', 'ai');
    }, 1200);
  };

  const samplePrompts = [
    "How to start reducing carbon?",
    "Show me a 4-week green roadmap",
    "How does composting save carbon?"
  ];

  return (
    <div className="glass-panel rounded-3xl overflow-hidden border border-emerald-500/15 flex flex-col h-[550px] shadow-2xl relative">
      
      {/* Bioluminescent Highlight Node */}
      <div className="absolute -top-10 -right-10 w-28 h-28 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />

      {/* Chat Header */}
      <div className="bg-emerald-950/40 p-4.5 border-b border-emerald-500/10 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/15 rounded-xl border border-emerald-500/20 text-emerald-400">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-outfit font-extrabold text-sm text-emerald-100 flex items-center gap-2">
              EcoPulse Carbon Coach <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            </h4>
            <p className="text-[10px] text-emerald-300/50">Ask questions and formulate sustainability plans</p>
          </div>
        </div>

        {/* Audio Toggle */}
        <button
          onClick={() => {
            const current = !speechEnabled;
            setSpeechEnabled(current);
            if (!current) window.speechSynthesis.cancel();
          }}
          className={`p-2 rounded-full border transition-all ${
            speechEnabled
              ? 'bg-emerald-500/25 border-emerald-500/30 text-emerald-300'
              : 'bg-emerald-950/40 border-emerald-500/10 text-emerald-100/40 hover:text-emerald-300'
          }`}
          title={speechEnabled ? "Mute responses" : "Unmute responses"}
          aria-label={speechEnabled ? "Mute voice responses" : "Unmute voice responses"}
        >
          {speechEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-emerald-950/5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-[85%] ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            {/* Avatar */}
            <div
              className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 border ${
                msg.sender === 'user'
                  ? 'bg-emerald-500/20 border-emerald-400/20 text-emerald-300'
                  : 'bg-emerald-950 border-emerald-500/15 text-emerald-400'
              }`}
            >
              {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            {/* Bubble */}
            <div
              className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                msg.sender === 'user'
                  ? 'bg-emerald-500/15 border border-emerald-500/20 text-emerald-100 rounded-tr-none'
                  : 'bg-emerald-950/50 border border-emerald-500/10 text-emerald-200/90 rounded-tl-none'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* AI Typing Indicator */}
        {isTyping && (
          <div className="flex gap-3 max-w-[80%] mr-auto">
            <div className="h-8 w-8 rounded-xl bg-emerald-950 border border-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Bot className="h-4 w-4" />
            </div>
            <div className="bg-emerald-950/50 border border-emerald-500/10 p-4 rounded-2xl rounded-tl-none flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      {messages.length <= 1 && (
        <div className="px-5 py-2 flex flex-wrap gap-2 justify-center bg-emerald-950/10 border-t border-emerald-500/5">
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => setInputValue(p)}
              className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/15 rounded-full text-[10px] font-bold text-emerald-300 transition-all text-left"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input controls */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-emerald-500/10 bg-emerald-950/40 flex items-center gap-3">
        {/* Voice dictation */}
        <button
          type="button"
          onClick={toggleListening}
          className={`p-3 rounded-xl border transition-all ${
            isListening
              ? 'bg-red-500/20 border-red-500/30 text-red-400 animate-pulse'
              : 'bg-emerald-500/10 border-emerald-500/10 text-emerald-300 hover:border-emerald-500/20'
          }`}
          title="Dictate message"
          aria-label={isListening ? "Stop voice dictation" : "Start voice dictation"}
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={isListening ? "Listening..." : "Ask: 'How do I start composting?'"}
          className="flex-1 bg-emerald-950/45 border border-emerald-500/15 hover:border-emerald-500/30 focus:border-emerald-400 focus:outline-none px-4 py-3 rounded-xl text-emerald-100 text-xs transition-all"
        />

        <button
          type="submit"
          aria-label="Send message"
          className="p-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white rounded-xl shadow-lg border border-emerald-400/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
