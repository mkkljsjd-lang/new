
import { GoogleGenAI, Modality } from "@google/genai";

/**
 * Decodes a base64 string into a Uint8Array.
 */
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Decodes raw PCM audio data into an AudioBuffer.
 */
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

/**
 * High-speed Browser TTS using Web Speech API.
 * Optimized for natural speed and language detection.
 */
export const playLocalTTS = (text: string, lang: string = 'en'): Promise<void> => {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    
    // Attempt to find a voice matching the requested language
    // 'en' for English, 'ur' for Urdu, 'ar' for Arabic
    let preferredVoice = voices.find(v => v.lang.startsWith(lang));
    
    // Fallback logic for high quality English
    if (!preferredVoice && lang === 'en') {
      preferredVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Natural'));
    }

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    // Set specific locale strings
    if (lang === 'ur') utterance.lang = 'ur-PK';
    else if (lang === 'ar') utterance.lang = 'ar-SA';
    else utterance.lang = 'en-US';

    utterance.rate = 0.9; // Slightly slower for better Tajweed/educational clarity
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    window.speechSynthesis.speak(utterance);
  });
};

/**
 * Smart hybrid play function: Uses Local TTS for instant response.
 */
export const playVoice = async (text: string, lang: string = 'en') => {
  await playLocalTTS(text, lang);
};
