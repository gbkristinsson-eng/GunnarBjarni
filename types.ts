
export interface SwineResponder {
  number: string;
  name: string;
  role: string;
  instruction: string;
  icon: string;
  color: string;
  phoneNumber: string;
}

export interface CallState {
  isActive: boolean;
  responder: SwineResponder | null;
  status: 'connecting' | 'connected' | 'ended';
  transcription: string;
}
