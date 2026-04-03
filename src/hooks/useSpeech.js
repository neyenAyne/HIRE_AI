import { useState, useCallback, useRef, useEffect } from 'react';

export function useSpeech() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const onResultRef = useRef(null);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const isSupported = Boolean(SpeechRecognition) && Boolean(window.speechSynthesis);

  // Initialize recognition
  useEffect(() => {
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = 'es-ES';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      if (final) {
        setTranscript(prev => prev + final);
        setInterimTranscript('');
        // Reset silence timer
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          if (onResultRef.current) {
            onResultRef.current();
          }
        }, 2500);
      } else {
        setInterimTranscript(interim);
        // Reset silence timer on any activity
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          if (onResultRef.current) {
            onResultRef.current();
          }
        }, 2500);
      }
    };

    recognition.onerror = (event) => {
      if (event.error !== 'aborted') {
        console.warn('Speech recognition error:', event.error);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      clearTimeout(silenceTimerRef.current);
      try { recognition.abort(); } catch {}
    };
  }, [SpeechRecognition]);

  const startListening = useCallback((onSilence) => {
    if (!recognitionRef.current) return;

    setTranscript('');
    setInterimTranscript('');
    onResultRef.current = onSilence;

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch {
      // May already be started
    }
  }, []);

  const stopListening = useCallback(() => {
    clearTimeout(silenceTimerRef.current);
    if (!recognitionRef.current) return;

    try {
      recognitionRef.current.stop();
    } catch {}
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  const speak = useCallback((text) => {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve();
        return;
      }

      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = 0.88;
      utterance.pitch = 1.1;

      // Prefer Spanish female voices by name, fall back to any Spanish voice
      const voices = window.speechSynthesis.getVoices();
      const preferred = ['Google español', 'Microsoft Helena', 'Mónica', 'Paulina'];
      let voice = null;
      for (const name of preferred) {
        voice = voices.find(v => v.name.includes(name) && v.lang.startsWith('es'));
        if (voice) break;
      }
      if (!voice) voice = voices.find(v => v.lang.startsWith('es'));
      if (voice) utterance.voice = voice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        resolve();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }, []);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  const getFinalTranscript = useCallback(() => {
    const final = transcript + interimTranscript;
    return final.trim();
  }, [transcript, interimTranscript]);

  return {
    isSupported,
    isListening,
    isSpeaking,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    getFinalTranscript,
  };
}
