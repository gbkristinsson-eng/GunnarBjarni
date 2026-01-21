
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RESPONDERS } from './constants';
import { SwineResponder, CallState } from './types';
import { connectToSwine } from './services/geminiLive';

const Logo = () => (
  <div className="flex flex-col items-center justify-center mb-8">
    <div className="relative w-24 h-24 bg-pink-300 rounded-full flex items-center justify-center shadow-lg border-4 border-pink-400">
      <i className="fa-solid fa-piggy-bank text-white text-5xl"></i>
      <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-2 border-2 border-pink-400">
         <i className="fa-solid fa-phone text-pink-500 text-sm"></i>
      </div>
    </div>
    <h1 className="text-3xl font-bold text-pink-600 mt-4 tracking-tight">999 SWINE</h1>
    <p className="text-pink-400 text-sm font-medium uppercase tracking-widest">Emergency Services</p>
  </div>
);

const CallScreen: React.FC<{ 
  callState: CallState; 
  onEndCall: () => void;
}> = ({ callState, onEndCall }) => {
  const { responder, status, transcription } = callState;
  
  if (!responder) return null;

  return (
    <div className="fixed inset-0 bg-pink-600 z-50 flex flex-col items-center justify-between p-12 text-white animate-in fade-in duration-500">
      <div className="flex flex-col items-center mt-12">
        <div className={`w-32 h-32 ${responder.color} rounded-full flex items-center justify-center shadow-2xl mb-6 ring-8 ring-pink-500/50`}>
          <i className={`fa-solid ${responder.icon} text-6xl`}></i>
        </div>
        <h2 className="text-4xl font-bold mb-1">{responder.name}</h2>
        <p className="text-pink-200 text-xl font-medium mb-2">{responder.role}</p>
        <p className="text-pink-300 font-mono tracking-wider text-lg mb-4">{responder.phoneNumber}</p>
        <p className="text-pink-100/80 animate-pulse text-sm uppercase tracking-widest">
          {status === 'connecting' ? 'Establishing Line...' : 'Live Connection'}
        </p>
      </div>

      <div className="flex-1 w-full max-w-md mx-auto my-8 overflow-y-auto bg-pink-700/30 rounded-2xl p-6 backdrop-blur-sm border border-pink-500/30">
        <p className="text-pink-100 italic text-lg leading-relaxed">
          {transcription || "Listening for oinks..."}
        </p>
      </div>

      <div className="mb-12">
        <button 
          onClick={onEndCall}
          className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors active:scale-95 group"
        >
          <i className="fa-solid fa-phone-slash text-3xl group-hover:rotate-12 transition-transform"></i>
        </button>
      </div>
    </div>
  );
};

export default function App() {
  const [callState, setCallState] = useState<CallState>({
    isActive: false,
    responder: null,
    status: 'ended',
    transcription: ''
  });
  const activeSessionRef = useRef<{ close: () => Promise<void> } | null>(null);

  const startCall = useCallback(async (responder: SwineResponder) => {
    setCallState({
      isActive: true,
      responder,
      status: 'connecting',
      transcription: ''
    });

    try {
      const session = await connectToSwine(responder, {
        onOpen: () => {
          setCallState(prev => ({ ...prev, status: 'connected' }));
        },
        onTranscript: (text) => {
          setCallState(prev => ({ ...prev, transcription: prev.transcription + ' ' + text }));
        },
        onClose: () => {
          setCallState({
            isActive: false,
            responder: null,
            status: 'ended',
            transcription: ''
          });
        }
      });
      activeSessionRef.current = session;
    } catch (err) {
      console.error("Failed to start swine call:", err);
      setCallState({ isActive: false, responder: null, status: 'ended', transcription: '' });
      alert("Could not connect to the swine dispatch. Check your microphone and API Key.");
    }
  }, []);

  const endCall = useCallback(async () => {
    if (activeSessionRef.current) {
      await activeSessionRef.current.close();
      activeSessionRef.current = null;
    }
    setCallState({
      isActive: false,
      responder: null,
      status: 'ended',
      transcription: ''
    });
  }, []);

  const handleKeyPress = (num: string) => {
    const responder = RESPONDERS[num];
    if (responder) {
      startCall(responder);
    }
  };

  const dialButtons = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-pink-50">
      <div className="w-full max-w-sm bg-white rounded-[3rem] shadow-2xl p-8 border-[12px] border-pink-200 overflow-hidden relative">
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-6 bg-pink-100 rounded-full"></div>
        
        <div className="mt-10">
          <Logo />
        </div>

        <div className="grid grid-cols-3 gap-6 mt-12">
          {dialButtons.map((btn) => (
            <button
              key={btn}
              onClick={() => handleKeyPress(btn)}
              className="flex flex-col items-center justify-center w-16 h-16 mx-auto rounded-full bg-pink-50 hover:bg-pink-100 active:bg-pink-200 transition-all shadow-sm group"
            >
              <span className="text-2xl font-semibold text-pink-600 group-hover:scale-110 transition-transform">
                {btn}
              </span>
              {RESPONDERS[btn] && (
                <span className="text-[0.65rem] text-pink-400 font-bold uppercase -mt-1">
                  {RESPONDERS[btn].name}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <div className="w-16 h-1 bg-pink-200 rounded-full"></div>
        </div>
      </div>

      <footer className="mt-8 text-center max-w-xs">
        <p className="text-pink-300 text-xs font-medium uppercase tracking-tighter">In case of a real emergency, call 112. In case of a pig emergency, use 999 SWINE.</p>
      </footer>

      {callState.isActive && (
        <CallScreen 
          callState={callState} 
          onEndCall={endCall} 
        />
      )}
    </div>
  );
}
