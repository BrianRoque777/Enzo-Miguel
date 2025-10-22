import React from 'react';
import { VoiceName } from '../types';
import Spinner from './Spinner';

interface VoiceSelectorProps {
  selectedVoice: VoiceName;
  onVoiceChange: (voice: VoiceName) => void;
  onPreviewVoice: (voice: VoiceName) => void;
  playingVoice: VoiceName | null;
  disabled: boolean;
}

const PlayIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path d="M6.3 2.841A1.5 1.5 0 0 0 4 4.11V15.89a1.5 1.5 0 0 0 2.3 1.269l9.344-5.89a1.5 1.5 0 0 0 0-2.538L6.3 2.841Z" />
    </svg>
);


const VoiceSelector: React.FC<VoiceSelectorProps> = ({ selectedVoice, onVoiceChange, onPreviewVoice, playingVoice, disabled }) => {
  const voices = Object.values(VoiceName);
  
  // Atualiza a informação visual para o novo conjunto de vozes.
  const voiceInfo: Record<VoiceName, { gender: string; emoji: string }> = {
    [VoiceName.OSabio]: { gender: 'Masculino', emoji: '🦉' },
    [VoiceName.OHistoriador]: { gender: 'Masculino', emoji: '📜' },
    [VoiceName.OGuardiao]: { gender: 'Masculino', emoji: '🛡️' },
    [VoiceName.OEscriba]: { gender: 'Masculino', emoji: '✍️' },
    [VoiceName.OAcademico]: { gender: 'Masculino', emoji: '🎓' },
    [VoiceName.OAntiquario]: { gender: 'Masculino', emoji: '🏺' },
    [VoiceName.OPesquisador]: { gender: 'Masculino', emoji: '🔬' },
    [VoiceName.OCurador]: { gender: 'Masculino', emoji: '🖼️' },
    [VoiceName.OMentor]: { gender: 'Masculino', emoji: '👨‍🏫' },
    [VoiceName.OReitor]: { gender: 'Masculino', emoji: '🏛️' },
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-200 mb-3">Escolha uma voz</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {voices.map((voice) => {
          const isPlayingThis = playingVoice === voice;
          const isAnotherPlaying = playingVoice !== null && !isPlayingThis;

          return (
            <div key={voice} className="relative">
              <button
                onClick={() => onVoiceChange(voice)}
                disabled={disabled}
                className={`w-full h-full p-4 rounded-lg text-center transition-all duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed
                  ${selectedVoice === voice 
                    ? 'bg-blue-600 text-white shadow-lg ring-2 ring-blue-400' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
              >
                <span className="text-3xl" role="img" aria-label={voiceInfo[voice].gender}>{voiceInfo[voice].emoji}</span>
                <p className="mt-2 font-semibold">{voice}</p>
                <p className="text-xs text-gray-400">{voiceInfo[voice].gender}</p>
              </button>

              <button
                onClick={() => onPreviewVoice(voice)}
                disabled={disabled || isAnotherPlaying}
                title={`Ouvir amostra de ${voice}`}
                aria-label={`Ouvir amostra de ${voice}`}
                className="absolute top-2 right-2 p-1.5 rounded-full text-white bg-black bg-opacity-30 hover:bg-opacity-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {isPlayingThis ? <Spinner /> : <PlayIcon />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VoiceSelector;