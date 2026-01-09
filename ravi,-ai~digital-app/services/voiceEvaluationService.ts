
import { analyzeAudio } from "./geminiService";

// Fix: Define and export EvaluationResult interface locally instead of importing it from geminiService (where it doesn't exist)
export interface EvaluationResult {
  accuracy: number;
  transcription: string;
  feedback: string;
}

export const evaluatePronunciation = async (audioBase64: string, targetText: string): Promise<EvaluationResult> => {
  const prompt = `You are an elite English Pronunciation Coach. 
  Target Phrase: "${targetText}"
  
  Task: Analyze the provided audio recording of a user attempting to say this phrase.
  
  Evaluation Criteria:
  1. Phonetic Accuracy: Are individual vowels and consonants pronounced correctly?
  2. Word Stress: Is the emphasis on the correct syllables?
  3. Intonation & Flow: Does it sound natural or mechanical?
  
  Scoring Guideline:
  - 90-100%: Near-native, clear, and perfectly stressed.
  - 70-89%: Understandable but with minor accent or slight mispronunciations.
  - 50-69%: Major errors in key sounds (e.g., 'th', 'r', 'v/b' confusion).
  - Below 50%: Unrecognizable or completely different words.
  
  Be rigorous. Do not give 100% unless it is perfect.
  
  Return the result in this JSON structure ONLY:
  {
    "accuracy": (integer 0-100),
    "transcription": "the exact words you heard",
    "feedback": "A helpful, encouraging but honest 1-sentence tip on how to improve."
  }`;

  try {
    const result = await analyzeAudio(audioBase64, `Analyze this audio against the target: "${targetText}".`, prompt, 'gemini-3-pro-preview');
    return {
      accuracy: typeof result.accuracy === 'number' ? result.accuracy : 0,
      transcription: result.transcription || "Could not recognize speech.",
      feedback: result.feedback || "Please try speaking more clearly."
    };
  } catch (error) {
    console.error("Voice Evaluation Error:", error);
    return {
      accuracy: 0,
      transcription: "Processing Error",
      feedback: "The AI was unable to analyze this audio. Try a shorter, clearer recording."
    };
  }
};
