
import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob } from '@google/genai';

// --- Helper Functions for Audio Encoding/Decoding ---

// btoa and atob are not available in all JS environments (e.g. workers), so we provide our own.
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Custom PCM audio decoder
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


// --- Main useLiveChat Hook ---

interface UseLiveChatProps {
    systemInstruction: string;
    onComplete: (userInput: string, modelOutput: string) => void;
}

const useLiveChat = ({ systemInstruction, onComplete }: UseLiveChatProps) => {
    const [isListening, setIsListening] = useState(false);
    const [liveError, setLiveError] = useState<string | null>(null);
    const [liveTranscript, setLiveTranscript] = useState({ user: '', model: '' });

    const sessionRef = useRef<LiveSession | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const outputSources = useRef<Set<AudioBufferSourceNode>>(new Set());
    const nextStartTime = useRef(0);

    const startListening = useCallback(async () => {
        if (isListening) return;

        setLiveError(null);
        setLiveTranscript({ user: '', model: '' });
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            // Setup input audio processing
            const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            audioContextRef.current = inputAudioContext;
            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;

            // Setup output audio playback
            const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            outputAudioContextRef.current = outputAudioContext;
            const outputNode = outputAudioContext.createGain();
            outputNode.connect(outputAudioContext.destination);

            let currentInputTranscription = '';
            let currentOutputTranscription = '';

            const sessionPromise = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob: Blob = {
                                data: encode(new Uint8Array(new Int16Array(inputData.map(d => d * 32768)).buffer)),
                                mimeType: 'audio/pcm;rate=16000',
                            };
                            sessionPromise.then((session) => session.sendRealtimeInput({ media: pcmBlob }));
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContext.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        // Handle transcription
                        if (message.serverContent?.inputTranscription) {
                            currentInputTranscription += message.serverContent.inputTranscription.text;
                            setLiveTranscript(prev => ({ ...prev, user: currentInputTranscription }));
                        }
                        if (message.serverContent?.outputTranscription) {
                            currentOutputTranscription += message.serverContent.outputTranscription.text;
                             setLiveTranscript(prev => ({ ...prev, model: currentOutputTranscription }));
                        }
                        if (message.serverContent?.turnComplete) {
                            onComplete(currentInputTranscription, currentOutputTranscription);
                            currentInputTranscription = '';
                            currentOutputTranscription = '';
                            setLiveTranscript({ user: '', model: '' });
                        }

                        // Handle audio playback
                        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (audioData) {
                            nextStartTime.current = Math.max(nextStartTime.current, outputAudioContext.currentTime);
                            const audioBuffer = await decodeAudioData(decode(audioData), outputAudioContext, 24000, 1);
                            const source = outputAudioContext.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputNode);
                            source.addEventListener('ended', () => outputSources.current.delete(source));
                            source.start(nextStartTime.current);
                            nextStartTime.current += audioBuffer.duration;
                            outputSources.current.add(source);
                        }
                        
                        // Handle interruption
                        if (message.serverContent?.interrupted) {
                            for (const source of outputSources.current.values()) {
                                source.stop();
                                outputSources.current.delete(source);
                            }
                            nextStartTime.current = 0;
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Live session error:', e);
                        setLiveError(`An error occurred: ${e.message}. Please try again.`);
                        stopListening();
                    },
                    onclose: () => {
                        // This is called when the session is closed, either manually or by the server.
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    outputAudioTranscription: {},
                    inputAudioTranscription: {},
                    systemInstruction: systemInstruction,
                },
            });
            
            sessionRef.current = await sessionPromise;
            setIsListening(true);
        } catch (err: any) {
            console.error('Failed to start listening:', err);
            setLiveError(`Could not start voice session. Please ensure microphone permissions are granted. Error: ${err.message}`);
            setIsListening(false);
        }
    }, [isListening, systemInstruction, onComplete]);

    const stopListening = useCallback(() => {
        if (!isListening) return;

        // Clean up audio resources
        mediaStreamRef.current?.getTracks().forEach(track => track.stop());
        scriptProcessorRef.current?.disconnect();
        audioContextRef.current?.close();
        outputAudioContextRef.current?.close();

        // Close the session
        sessionRef.current?.close();

        // Reset state
        sessionRef.current = null;
        mediaStreamRef.current = null;
        audioContextRef.current = null;
        scriptProcessorRef.current = null;
        outputAudioContextRef.current = null;
        outputSources.current.clear();
        nextStartTime.current = 0;
        
        setIsListening(false);
    }, [isListening]);
    
    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if(isListening) {
                stopListening();
            }
        }
    }, [isListening, stopListening]);


    return { isListening, liveTranscript, liveError, startListening, stopListening };
};

export default useLiveChat;
