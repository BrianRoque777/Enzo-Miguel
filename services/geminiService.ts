import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceName, LanguageCode } from '../types';

// Mapeia o novo conjunto de vozes para vozes de API válidas e com perfil adequado.
const voiceApiMap: Record<string, string> = {
  [VoiceName.OSabio]: 'algenib',
};

// Mapa de instruções de tom neutro para cada idioma.
// O uso de colchetes ajuda o modelo a entender que isso é uma instrução, não texto para ser lido.
const neutralToneInstructionMap: Record<LanguageCode, string> = {
  [LanguageCode.Portuguese]: '[narração neutra]',
  [LanguageCode.English]: '[neutral narration]',
  [LanguageCode.Spanish]: '[narración neutral]',
  [LanguageCode.Arabic]: '[سرد محايد]',
  [LanguageCode.Chinese]: '[中性叙述]',
  [LanguageCode.Czech]: '[neutrální vyprávění]',
  [LanguageCode.Danish]: '[neutral fortælling]',
  [LanguageCode.Dutch]: '[neutrale vertelling]',
  [LanguageCode.Finnish]: '[neutraali kerronta]',
  [LanguageCode.French]: '[narration neutre]',
  [LanguageCode.German]: '[neutrale Erzählung]',
  [LanguageCode.Greek]: '[ουδέτερη αφήγηση]',
  [LanguageCode.Hindi]: '[तटस्थ कथन]',
  [LanguageCode.Hungarian]: '[semleges narráció]',
  [LanguageCode.Indonesian]: '[narasi netral]',
  [LanguageCode.Italian]: '[narrazione neutra]',
  [LanguageCode.Japanese]: '[ニュートラルなナレーション]',
  [LanguageCode.Korean]: '[중립적 인 내레이션]',
  [LanguageCode.Norwegian]: '[nøytral fortelling]',
  [LanguageCode.Polish]: '[neutralna narracja]',
  [LanguageCode.Romanian]: '[narațiune neutră]',
  [LanguageCode.Russian]: '[нейтральное повествование]',
  [LanguageCode.Slovak]: '[neutrálne rozprávanie]',
  [LanguageCode.Swedish]: '[neutral berättarröst]',
  [LanguageCode.Thai]: '[การบรรยายที่เป็นกลาง]',
  [LanguageCode.Turkish]: '[nötr anlatım]',
  [LanguageCode.Vietnamese]: '[lời kể trung tính]',
};


export async function generateSpeech(text: string): Promise<string | null> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const language = LanguageCode.Portuguese;

  const apiVoiceName = voiceApiMap[VoiceName.OSabio];

  const instruction = neutralToneInstructionMap[language];
  const promptText = `${instruction} ${text}`;
  
  // O parâmetro `systemInstruction` foi removido pois causava um erro interno (500) com o modelo TTS.
  // A instrução de tom agora é prefixada ao texto.
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: promptText }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: apiVoiceName },
          },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio ?? null;
}