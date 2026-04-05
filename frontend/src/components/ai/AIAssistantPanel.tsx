import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Mic, XCircle, AlertCircle, Sparkles } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';

export const AIAssistantPanel = () => {
  const [input, setInput] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // Dragging state
  const [position, setPosition] = useState({ 
    x: typeof window !== 'undefined' ? window.innerWidth - 420 : 0, 
    y: typeof window !== 'undefined' ? window.innerHeight - 400 : 0 
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag on the header background, not on buttons/icons inside
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('.cursor-pointer')) return;
    setIsDragging(true);
    dragRef.current = { startX: e.clientX, startY: e.clientY, initialX: position.x, initialY: position.y };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      setPosition({
        x: dragRef.current.initialX + (e.clientX - dragRef.current.startX),
        y: dragRef.current.initialY + (e.clientY - dragRef.current.startY)
      });
    };
    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const aiSteps = useUIStore(state => state.aiSteps);
  const clearAISteps = useUIStore(state => state.clearAISteps);
  
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    // In a real implementation this would send via WebSocket or an initial fetch to start the graph
    // We send initially to the POST endpoint, which then streams over WS
    try {
      clearAISteps();
      fetch('http://localhost:8000/api/ai/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: input }),
      });
      setInput('');
    } catch (err) {
      console.error(err);
    }
  };

  const cancelAI = () => {
    // Send a cancel signal over websocket
    // Assuming backend handles CANCEL message
    fetch('http://localhost:8000/api/ai/cancel', { method: 'POST' });
    clearAISteps();
  };

  const activeStep = aiSteps.find(s => s.status === 'active');
  const finishedSteps = aiSteps.filter(s => s.status === 'completed');
  const isWorking = aiSteps.length > 0 && aiSteps[aiSteps.length - 1].id !== 'done';

  return (
    <div 
      style={{ left: position.x || 'auto', top: position.y || 'auto', right: position.x ? 'auto' : '1.5rem', bottom: position.y ? 'auto' : '1.5rem' }}
      className={`fixed w-96 bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl border border-indigo-100 flex flex-col overflow-hidden z-[60] ${isDragging ? 'transition-none cursor-grabbing opacity-90' : 'transition-all'}`}
    >
      {/* Header */}
      <div 
        className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 text-white flex justify-between items-center cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setIsCollapsed(!isCollapsed)}>
          <Bot className="w-5 h-5" />
          <span className="font-semibold">AI Assistant</span>
        </div>
        
        <div className="flex items-center gap-2">
          {activeStep && !isCollapsed && (
            <button 
              onClick={(e) => { e.stopPropagation(); cancelAI(); }}
              className="flex items-center gap-1 text-xs bg-red-500/20 hover:bg-red-500/40 px-2 py-1 rounded-full transition-colors backdrop-blur-sm"
            >
              <XCircle className="w-3 h-3" />
              Interrupt
            </button>
          )}
          <button className="p-1 hover:bg-white/20 rounded-full transition-colors" onClick={() => setIsCollapsed(!isCollapsed)}>
            <svg className={`w-4 h-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <>
          {/* Operations View */}
          <div className="h-64 overflow-y-auto p-4 space-y-3 bg-gray-50/50">
        {aiSteps.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 space-y-3">
            <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mb-2">
              <Sparkles className="w-6 h-6 text-indigo-300" />
            </div>
            <p className="text-sm">Hi! I can browse and shop for you.</p>
            <p className="text-xs">Try saying:<br/>"Find me a cheap smartwatch and buy it."</p>
          </div>
        ) : (
          <div className="space-y-2 relative">
             {/* Progress line */}
             <div className="absolute left-3 top-2 bottom-6 w-0.5 bg-indigo-100 z-0"></div>
             
            {aiSteps.map((step, idx) => (
              <div key={step.id} className="relative z-10 flex gap-3 text-sm">
                <div className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                  step.status === 'completed' ? 'bg-green-100 text-green-600' :
                  step.status === 'active' ? 'bg-indigo-100 text-indigo-600 pulse-anim' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  {step.status === 'active' ? (
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
                  ) : (
                    <span className="text-[10px] font-bold">{idx + 1}</span>
                  )}
                </div>
                <div className={`p-2 rounded-lg ${
                  step.status === 'active' ? 'bg-white border-indigo-200 border shadow-sm' : 'text-gray-500'
                }`}>
                  {step.step}
                </div>
              </div>
            ))}
            {!isWorking && aiSteps.length > 0 && (
               <div className="relative z-10 flex gap-3 text-sm mt-4">
                  <div className="mt-0.5 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 bg-green-500 text-white shadow-sm">
                     <Sparkles className="w-3 h-3" />
                  </div>
                  <div className="p-2 rounded-lg bg-green-50 border-green-200 border text-green-700 font-medium shadow-sm">
                     操作完成！您可以繼續下指令了。
                  </div>
               </div>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t bg-white">
        <form onSubmit={sendMessage} className="relative flex items-center">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isWorking}
            placeholder={isWorking ? "AI is working..." : "Tell the AI what to do..."}
            className="w-full bg-gray-100 rounded-full pl-4 pr-20 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
          />
          <div className="absolute right-1 flex items-center gap-1">
             <button type="button" className="p-2 text-gray-400 hover:text-indigo-500 disabled:opacity-50" disabled={isWorking}>
               <Mic className="w-4 h-4" />
             </button>
             <button type="submit" className="p-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-full transition-colors disabled:opacity-50" disabled={isWorking}>
               <Send className="w-4 h-4" />
             </button>
          </div>
        </form>
      </div>
        </>
      )}
    </div>
  );
};
