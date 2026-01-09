import { analyzeAudio } from "./geminiService";

export interface TajweedPhoneme {
  char: string;
  score: number;
  feedback: string;
  status: 'correct' | 'improving' | 'incorrect';
}

export interface TajweedWord {
  word: string;
  score: number;
  phonemes: TajweedPhoneme[];
  ruleViolation: string | null;
  coachingTip: string;
  attempts?: number;
  previousScore?: number;
}

export interface TajweedEvaluation {
  overallScore: number;
  transcription: string;
  words: TajweedWord[];
  fluencyScore: number;
  makhrajScore: number;
  ghunnahScore: number;
  generalFeedback: string;
}

/**
 * Evaluates a recitation using advanced phonetic alignment and Tajweed rule matching.
 */
export const evaluateRecitation = async (
  audioBase64: string, 
  targetText: string, 
  isSingleWord: boolean = false
): Promise<TajweedEvaluation> => {
  const systemInstruction = `You are a Grand Master Tajweed Coach and Arabic Phonetics Expert. 
  Your task is to provide an ELSA Speak-style evaluation of a Quranic ${isSingleWord ? 'single word' : 'recitation'}.
  Target ${isSingleWord ? 'Word' : 'Ayah'} (Hafs 'an 'Asim): "${targetText}"
  
  EVALUATION PROCESS:
  1. Record Capture: Analyze the audio precisely.
  2. ${isSingleWord ? 'Focused Analysis' : 'Word Breakdown'}: Evaluate the Makhraj (articulation point) and Sifaat (characteristics) of every letter.
  3. Scoring: 
     - 🟢 (90-100%): Near-perfect makhraj and duration.
     - 🟡 (60-89%): Clear pronunciation but minor Tajweed rule deviations (e.g., short ghunnah, slightly weak qalqalah).
     - 🔴 (<60%): Major makhraj error or incorrect letter substitution.

  ${isSingleWord ? 'PRACTICE MODE FOCUS: Since this is a retry of a specific word, be extremely pedantic about the specific Tajweed rules for this word.' : ''}

  OUTPUT STRUCTURE (JSON ONLY):
  {
    "overallScore": (0-100),
    "transcription": "The Arabic text as heard by the AI",
    "fluencyScore": (0-100),
    "makhrajScore": (0-100),
    "ghunnahScore": (0-100),
    "generalFeedback": "A concise, encouraging summary of the recitation quality.",
    "words": [
      {
        "word": "The original Arabic word from the target text",
        "score": (0-100),
        "ruleViolation": "Identify specific Tajweed rules violated (e.g., 'Missing Ikhfa', 'Weak Qalqalah', 'Noon Sakinah rule error'), or null if correct",
        "coachingTip": "A direct tip on how to improve this specific word",
        "phonemes": [
          { 
            "char": "The Arabic letter", 
            "score": (0-100), 
            "feedback": "Brief note on articulation point (e.g., 'Tip of tongue', 'Inner lips', 'Deep throat')", 
            "status": "correct|improving|incorrect" 
          }
        ]
      }
    ]
  }
  
  Note: Ensure the 'words' array matches the sequence of words in the target text.`;

  try {
    const result = await analyzeAudio(audioBase64, `Analyze this audio against the target: "${targetText}". Provide granular feedback for each word and letter.`, systemInstruction, 'gemini-3-pro-preview');
    return result;
  } catch (error) {
    console.error("Advanced Tajweed AI Error:", error);
    throw error;
  }
};