import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Video, Mic, MicOff, VideoOff, PhoneOff, MessageSquare, 
  Send, Edit3, Type, Trash2, Copy, Check, X, Palette
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';

interface MessageItem {
  id: string;
  sender: 'You' | 'Dr. Smith';
  text: string;
  time: string;
}

interface PatientTelemedicineProps {
  onClose?: () => void;
}

export function PatientTelemedicine({ onClose }: PatientTelemedicineProps) {
  const navigate = useNavigate();
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callStatus, setCallStatus] = useState<'connected' | 'ended'>('connected');
  const [callSeconds, setCallSeconds] = useState(0);
  
  // Real-time Chat state
  const [messages, setMessages] = useState<MessageItem[]>([
    { 
      id: 'm-1', 
      sender: 'Dr. Smith', 
      text: 'Hello Ria, good to connect with you. How have your symptoms and fever been since yesterday?', 
      time: '10:30 AM' 
    }
  ]);
  const [inputText, setInputText] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Floating Notepad & Scribble Pad state (closed by default)
  const [showNotepad, setShowNotepad] = useState(false);
  const [notepadMode, setNotepadMode] = useState<'type' | 'scribble'>('type');
  const [typedNotes, setTypedNotes] = useState('Dr. Smith recommends drinking warm fluids and taking medications after meals.\n\nMedicines to buy:\n- Pantoprazole 40mg (Before breakfast)\n- Paracetamol 650mg (If fever > 100°F)');
  const [copied, setCopied] = useState(false);

  // Canvas Scribble Pad state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [penColor, setPenColor] = useState('#1e293b'); // slate-800
  const [penWidth] = useState(3);

  // Live call duration timer starting from 00:00
  useEffect(() => {
    if (callStatus !== 'connected') return;
    const interval = setInterval(() => {
      setCallSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [callStatus]);

  const formatDuration = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  };

  // Auto scroll chat to bottom when new messages arrive
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleEndCall = () => {
    setCallStatus('ended');
    if (onClose) {
      setTimeout(() => {
        onClose();
      }, 600);
    } else {
      setTimeout(() => {
        navigate('/patient');
      }, 600);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text) return;

    const newMsg: MessageItem = {
      id: `msg-${Date.now()}`,
      sender: 'You',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setInputText('');

    // Simulate smart Doctor reply
    setTimeout(() => {
      const replies = [
        "I've noted that down. Taking Pantoprazole 40mg before breakfast will relieve the acidity.",
        "Got it, Ria. If your temperature goes above 100°F, take Paracetamol 650mg.",
        "Understood. Please stay well hydrated with oral electrolytes and rest today.",
        "I have updated your digital prescription with these instructions. You can download it as soon as we conclude."
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];

      const docMsg: MessageItem = {
        id: `msg-${Date.now() + 1}`,
        sender: 'Dr. Smith',
        text: randomReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, docMsg]);
    }, 1200);
  };

  // Quick medicine chip click appends to notepad
  const handleInsertMed = (medName: string) => {
    setTypedNotes(prev => {
      const newLine = prev.trim().length > 0 ? '\n' : '';
      return `${prev}${newLine}• ${medName}`;
    });
  };

  const handleCopyNotes = () => {
    navigator.clipboard.writeText(typedNotes);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Canvas Drawing Handlers for Scribble Pad
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-200/70 flex justify-center animate-in fade-in duration-200">
      {/* Strictly Mobile-Sized Teleconsultation Container (matches PatientLayout 440px phone frame) */}
      <div className="relative flex h-screen w-full max-w-[440px] flex-col bg-slate-950 text-white shadow-2xl md:border-x md:border-slate-800 overflow-hidden font-sans">
        {/* Top Teleconsultation Navbar */}
        <header className="h-14 bg-slate-900 border-b border-slate-800 px-3 flex items-center justify-between gap-2 shrink-0 z-40">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm">
              Dr
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold text-white truncate">Teleconsult</h1>
                <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] py-0 px-1.5 shrink-0">
                  Live
                </Badge>
              </div>
              <p className="text-[11px] text-slate-400 truncate">Dr. Sarah Johnson</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Top Navbar Notepad Toggle Button */}
            <button
              type="button"
              onClick={() => setShowNotepad(prev => !prev)}
              aria-label={showNotepad ? 'Close Notepad' : 'Open Notepad'}
              className={`h-9 px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                showNotepad
                  ? 'bg-amber-500 text-slate-950 border-amber-400 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-100 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {showNotepad ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5 text-amber-400" />}
              <span>{showNotepad ? 'Close' : 'Notepad'}</span>
            </button>

            <button
              type="button"
              onClick={handleEndCall}
              className="h-9 px-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1 shadow-md cursor-pointer"
              title="End Call and return to Homepage"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>End</span>
            </button>
          </div>
        </header>

        {/* Call Ended Banner */}
        {callStatus === 'ended' && (
          <div className="bg-red-600/90 text-white text-xs font-semibold text-center py-1.5 px-3 shrink-0">
            Ending consultation and returning to Home...
          </div>
        )}

        {/* Mobile Stacked Video + Chat Workspace */}
        <div className="flex-1 flex flex-col gap-2.5 p-2.5 overflow-hidden min-h-0 relative">
          {/* Doctor Video Area (Compact Mobile Stage) */}
          <div className="h-[46%] min-h-[215px] relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex flex-col justify-between shrink-0">
            {/* Live Timer Pill */}
            <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5 text-[11px] font-mono tabular-nums bg-slate-950/75 px-2 py-0.5 rounded-full text-emerald-400 border border-slate-700/80">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
              <span>{formatDuration(callSeconds)}</span>
            </div>

            {/* Main Doctor Video Display */}
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pb-10">
              <div className="flex flex-col items-center text-center px-4">
                <div className="relative mb-2.5">
                  <div className="w-20 h-20 rounded-full border-2 border-teal-500/80 shadow-[0_0_24px_rgba(20,184,166,0.25)] bg-gradient-to-br from-teal-700 to-blue-700 flex items-center justify-center text-white font-bold text-2xl">
                    SJ
                  </div>
                  <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center text-white text-[9px]">
                    ✓
                  </div>
                </div>
                <h3 className="text-base font-bold text-white tracking-wide">Dr. Sarah Johnson, MD</h3>
                <p className="text-xs text-teal-300 font-medium">Cardiology • MedCore Hospital</p>
                <div className="mt-1.5 flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-0.5 rounded-full text-[11px] text-slate-300 border border-slate-700/60">
                  Audio &amp; Video Connected
                </div>
              </div>
            </div>

            {/* Patient PiP Camera (Bottom-Right of Video) */}
            <div className="absolute bottom-3 right-2.5 w-20 h-16 bg-slate-900 rounded-xl border border-slate-700 overflow-hidden shadow-xl z-20">
              {isVideoOff ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/90 text-slate-400 text-[10px]">
                  <VideoOff className="w-4 h-4 mb-0.5 text-slate-500" />
                  <span>Off</span>
                </div>
              ) : (
                <div className="relative w-full h-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                  <span className="text-sm font-bold text-teal-300">You</span>
                </div>
              )}
            </div>

            {/* Video Bottom Call Controls */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center space-x-2.5 bg-slate-950/85 backdrop-blur-md px-4 py-1.5 rounded-full border border-slate-700 shadow-xl z-20">
              <Button
                variant={isMuted ? 'destructive' : 'secondary'}
                size="icon"
                className="rounded-full w-9 h-9 shadow-sm"
                onClick={() => setIsMuted(!isMuted)}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4" />}
              </Button>

              <Button
                variant={isVideoOff ? 'destructive' : 'secondary'}
                size="icon"
                className="rounded-full w-9 h-9 shadow-sm"
                onClick={() => setIsVideoOff(!isVideoOff)}
                title={isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
              >
                {isVideoOff ? <VideoOff className="w-4 h-4 text-white" /> : <Video className="w-4 h-4" />}
              </Button>

              <Button
                variant="destructive"
                size="icon"
                className="rounded-full w-10 h-10 bg-red-600 hover:bg-red-700 shadow-md"
                onClick={handleEndCall}
                title="End Consultation"
              >
                <PhoneOff className="w-4 h-4 text-white" />
              </Button>
            </div>
          </div>

          {/* Bottom Panel: Interactive Consultation Chat */}
          <div className="flex-1 min-h-0 flex flex-col bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
            {/* Chat Header */}
            <div className="px-3 py-2 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-teal-400" />
                <h3 className="font-bold text-xs text-white">Consultation Chat</h3>
              </div>
              <span className="text-[10px] text-slate-400">Live with Dr. Smith</span>
            </div>

            {/* Chat Messages Space (Messages show above the input bar) */}
            <div className="flex-1 p-3 overflow-y-auto space-y-2.5 bg-slate-950/60 custom-scrollbar">
              {messages.map((msg) => {
                const isMe = msg.sender === 'You';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-1`}
                  >
                    <div className="flex items-center gap-1 mb-0.5">
                      <span className="text-[10px] font-bold text-slate-400">
                        {isMe ? 'You' : 'Dr. Smith'}
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono">{msg.time}</span>
                    </div>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                        isMe
                          ? 'bg-teal-600 text-white rounded-br-xs shadow-md'
                          : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-xs shadow-md'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input Bar */}
            <form onSubmit={handleSendMessage} className="p-2 border-t border-slate-800 bg-slate-900/90 flex gap-2 shrink-0">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type message to doctor..."
                className="flex-1 min-w-0 bg-slate-950 border border-slate-700 focus:border-teal-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
              />
              <Button
                type="submit"
                size="sm"
                className="bg-teal-600 hover:bg-teal-700 text-white h-9 px-3 rounded-xl flex items-center gap-1 shadow-xs shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="text-xs">Send</span>
              </Button>
            </form>
          </div>

          {/* Mobile Floating Notepad Overlay (Only opens when Notepad button in top navbar is clicked) */}
          {showNotepad && (
            <div className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-[1px] p-2.5 flex flex-col justify-start">
              <div className="w-full bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 flex flex-col max-h-full">
                {/* Notepad Header */}
                <div className="px-3 py-2.5 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-md bg-amber-500 text-white flex items-center justify-center shrink-0">
                      <Edit3 className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-slate-900 truncate">Patient Notepad</h4>
                      <p className="text-[10px] text-slate-500 truncate">Notes &amp; medicine scribble</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* Mode Toggle */}
                    <div className="flex bg-white rounded-lg p-0.5 border border-amber-200">
                      <button
                        type="button"
                        onClick={() => setNotepadMode('type')}
                        className={`px-2 py-1 text-[10px] font-bold rounded flex items-center gap-1 transition-colors ${
                          notepadMode === 'type' ? 'bg-amber-500 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                        title="Type Notes"
                      >
                        <Type className="w-3 h-3" /> Type
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotepadMode('scribble')}
                        className={`px-2 py-1 text-[10px] font-bold rounded flex items-center gap-1 transition-colors ${
                          notepadMode === 'scribble' ? 'bg-amber-500 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                        title="Scribble / Draw"
                      >
                        <Palette className="w-3 h-3" /> Scribble
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowNotepad(false)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-amber-100/70 transition-colors"
                      title="Close Notepad"
                      aria-label="Close Notepad"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Mode 1: Type Notes */}
                {notepadMode === 'type' ? (
                  <div className="p-3 space-y-2.5 overflow-y-auto">
                    {/* Quick-insert medicine name buttons */}
                    <div>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                        Quick Add Medicine:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {[
                          'Pantoprazole 40mg',
                          'Paracetamol 650mg',
                          'Azithromycin 500mg',
                          'Cetirizine 10mg',
                          'ORS Sachet',
                          'Gelusil Antacid'
                        ].map(med => (
                          <button
                            key={med}
                            type="button"
                            onClick={() => handleInsertMed(med)}
                            className="text-[10px] font-medium bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 px-2 py-1 rounded-md border border-slate-200 transition-colors"
                          >
                            + {med}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Textarea */}
                    <textarea
                      rows={5}
                      value={typedNotes}
                      onChange={(e) => setTypedNotes(e.target.value)}
                      placeholder="Type doctor's advice, symptoms, medicine names..."
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 bg-amber-50/20 focus:bg-white outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 resize-none font-sans leading-relaxed"
                    />

                    {/* Actions Bar */}
                    <div className="flex justify-between items-center pt-1.5 border-t border-slate-100 text-xs gap-2">
                      <button
                        type="button"
                        onClick={() => setTypedNotes('')}
                        className="text-slate-500 hover:text-red-600 flex items-center gap-1 text-[11px] py-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Clear
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleCopyNotes}
                          className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg font-semibold text-[11px] flex items-center gap-1 shadow-2xs"
                        >
                          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copied ? 'Copied!' : 'Copy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowNotepad(false)}
                          className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-1.5 rounded-lg font-bold text-[11px]"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Mode 2: Scribble Canvas */
                  <div className="p-3 space-y-2.5 overflow-y-auto">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Scribble with finger:</span>
                      <div className="flex items-center gap-1.5">
                        {['#1e293b', '#2563eb', '#dc2626', '#16a34a'].map(color => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setPenColor(color)}
                            style={{ backgroundColor: color }}
                            className={`w-4 h-4 rounded-full border ${penColor === color ? 'ring-2 ring-amber-400 scale-110' : 'border-slate-300'}`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Canvas Pad */}
                    <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-inner cursor-crosshair">
                      <canvas
                        ref={canvasRef}
                        width={380}
                        height={180}
                        className="w-full h-44 touch-none bg-amber-50/20"
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                      />
                    </div>

                    <div className="flex justify-between items-center pt-1 text-xs">
                      <button
                        type="button"
                        onClick={clearCanvas}
                        className="text-slate-500 hover:text-red-600 flex items-center gap-1 text-[11px] py-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Clear Canvas
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowNotepad(false)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-1.5 rounded-lg font-bold text-[11px]"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
