import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { generateSpeech } from './services/geminiService';
import { createWavBlobFromBase64 } from './utils/audioUtils';
import Spinner from './components/Spinner';

const SOFT_CHAR_LIMIT = 1500;
const HARD_CHAR_LIMIT = 1550;

const initialText = '';

// --- Icon Components ---
const PlayIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M6.3 2.841A1.5 1.5 0 0 0 4 4.11V15.89a1.5 1.5 0 0 0 2.3 1.269l9.344-5.89a1.5 1.5 0 0 0 0-2.538L6.3 2.841Z" />
    </svg>
);

const PauseIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v10a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5ZM12.5 3.5A1.5 1.5 0 0 1 14 5v10a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5Z" />
    </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
        <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
    </svg>
);

// --- Types ---
interface AudioResult {
    id: number;
    status: 'pending' | 'generating' | 'success' | 'error';
    audioUrl?: string;
    error?: string;
}

// --- LocalStorage Functions ---
const getSavedText = () => localStorage.getItem('text_content') || initialText;

// --- Helper Functions ---
const splitTextIntoParts = (text: string): string[] => {
    const parts: string[] = [];
    let remainingText = text.trim();

    if (!remainingText) return [];

    while (remainingText.length > 0) {
        if (remainingText.length <= HARD_CHAR_LIMIT) {
            parts.push(remainingText);
            remainingText = '';
            continue;
        }

        const searchChunk = remainingText.substring(0, HARD_CHAR_LIMIT);
        const terminators = ['.', '!', '?', ':', '\n'];
        let splitIndex = -1;

        for (const p of terminators) {
            const lastIndex = searchChunk.lastIndexOf(p);
            // Prefer a split point further along in the text.
            if(lastIndex > splitIndex) {
              splitIndex = lastIndex;
            }
        }

        if (splitIndex !== -1) {
            splitIndex += 1; // Include the terminator in the part.
        } else {
            // If no terminator found, split at the last space before the soft limit.
            const hardChunk = remainingText.substring(0, SOFT_CHAR_LIMIT);
            const lastSpace = hardChunk.lastIndexOf(' ');
            splitIndex = (lastSpace !== -1) ? lastSpace + 1 : SOFT_CHAR_LIMIT;
        }
        
        const partText = remainingText.substring(0, splitIndex).trim();
        if (partText) {
            parts.push(partText);
        }
        remainingText = remainingText.substring(splitIndex).trim();
    }
    return parts;
};

const App: React.FC = () => {
    const [text, setText] = useState(getSavedText());
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [audioResults, setAudioResults] = useState<AudioResult[]>([]);
    const [currentlyPlaying, setCurrentlyPlaying] = useState<{ id: number; audio: HTMLAudioElement } | null>(null);

    const textParts = useMemo(() => splitTextIntoParts(text), [text]);

    // Save changes to localStorage
    useEffect(() => {
        localStorage.setItem('text_content', text);
    }, [text]);
    
    // Cleanup audio objects and URLs
    useEffect(() => {
        return () => {
            audioResults.forEach(result => {
                if (result.audioUrl) URL.revokeObjectURL(result.audioUrl);
            });
            currentlyPlaying?.audio.pause();
        };
    }, []); // Empty array ensures this runs only on unmount


    const handleClearAll = () => {
        setText(initialText);
        setAudioResults([]);
        setError(null);
        if (currentlyPlaying) {
            currentlyPlaying.audio.pause();
            setCurrentlyPlaying(null);
        }
    };

    const handleGenerateSpeech = useCallback(async () => {
        if (text.trim().length === 0) {
            setError('Por favor, insira algum texto.');
            return;
        }

        // Stop any currently playing audio
        if (currentlyPlaying) {
            currentlyPlaying.audio.pause();
            setCurrentlyPlaying(null);
        }
        
        // Revoke old object URLs before creating new ones
        audioResults.forEach(result => {
            if (result.audioUrl) URL.revokeObjectURL(result.audioUrl);
        });

        setIsLoading(true);
        setError(null);

        const initialResults: AudioResult[] = textParts.map((_, index) => ({
            id: index,
            status: 'pending',
        }));
        setAudioResults(initialResults);

        for (let i = 0; i < textParts.length; i++) {
            const partText = textParts[i];
            setAudioResults(prev => prev.map(r => r.id === i ? { ...r, status: 'generating' } : r));

            try {
                const base64Audio = await generateSpeech(partText);
                if (base64Audio) {
                    const audioBlob = createWavBlobFromBase64(base64Audio);
                    const url = URL.createObjectURL(audioBlob);
                    setAudioResults(prev => prev.map(r => r.id === i ? { ...r, status: 'success', audioUrl: url } : r));
                } else {
                    throw new Error('A API não retornou dados de áudio.');
                }
            } catch (e) {
                const errorMessage = e instanceof Error ? e.message : 'Erro desconhecido.';
                setError(`Erro na Parte ${i+1}: ${errorMessage}`);
                setAudioResults(prev => prev.map(r => r.id === i ? { ...r, status: 'error', error: errorMessage } : r));
                // Optional: Stop on first error
                // setIsLoading(false);
                // return;
            }
        }

        setIsLoading(false);
    }, [text, textParts, currentlyPlaying, audioResults]);

    const handlePlayPause = (result: AudioResult) => {
        if (currentlyPlaying?.id === result.id) {
            currentlyPlaying.audio.pause();
            setCurrentlyPlaying(null);
        } else {
            currentlyPlaying?.audio.pause();
            if (result.audioUrl) {
                const audio = new Audio(result.audioUrl);
                audio.onended = () => setCurrentlyPlaying(null);
                audio.play().catch(e => console.error("Error playing audio:", e));
                setCurrentlyPlaying({ id: result.id, audio });
            }
        }
    };
    
    const handleDownload = (result: AudioResult) => {
        if (!result.audioUrl) return;
        const a = document.createElement('a');
        a.href = result.audioUrl;
        a.download = `Parte_${result.id + 1}.wav`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="bg-gray-900 min-h-screen text-white flex flex-col items-center justify-center p-4 font-sans antialiased">
            <div className="w-full max-w-3xl bg-gray-800 rounded-xl shadow-2xl p-6 md:p-8 space-y-6 border border-gray-700">
                <header className="flex justify-between items-start">
                    <div className='text-left'>
                        <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                            Narrador IA
                        </h1>
                        <p className="text-gray-400 mt-2">Converta textos longos em áudio, parte por parte.</p>
                    </div>
                    <button
                        onClick={handleClearAll}
                        className="text-sm bg-gray-700 hover:bg-red-800/50 text-gray-300 hover:text-red-300 font-semibold py-2 px-3 rounded-md transition-colors duration-200 border border-gray-600 hover:border-red-700"
                        title="Limpa o campo de texto e os resultados."
                    >
                        Limpar
                    </button>
                </header>

                <main className="space-y-6">
                    <div>
                      <label htmlFor="main-text-input" className="block text-lg font-semibold text-gray-200 mb-3">
                        Seu Texto
                      </label>
                      <textarea
                          id="main-text-input"
                          value={text}
                          onChange={(e) => setText(e.target.value)}
                          placeholder="Cole seu texto aqui..."
                          className="w-full h-48 p-4 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow duration-200 text-gray-300 resize-y disabled:opacity-50"
                          disabled={isLoading}
                      />
                       <p className="text-sm text-right px-2 font-mono text-gray-400 mt-2">
                        {text.length} Caracteres | {textParts.length} {textParts.length === 1 ? 'Parte' : 'Partes'}
                       </p>
                    </div>
                    
                    {error && (
                        <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-md text-sm">
                            {error}
                        </div>
                    )}
                    
                    <button
                        onClick={handleGenerateSpeech}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center text-lg px-6 py-3 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
                    >
                        {isLoading ? (
                            <>
                                <Spinner />
                                <span className="ml-2">Gerando...</span>
                            </>
                        ) : (
                            'Converter em Áudio'
                        )}
                    </button>

                    {audioResults.length > 0 && (
                        <div className="space-y-3 pt-4">
                           <h3 className="text-lg font-semibold text-gray-200">Resultados</h3>
                            {audioResults.map((result) => (
                                <div key={result.id} className="bg-gray-700 p-3 rounded-lg flex items-center justify-between transition-all duration-300">
                                    <div className="flex items-center gap-3">
                                        <span className="font-semibold text-gray-300">Parte {result.id + 1}</span>
                                        {result.status === 'generating' && <Spinner />}
                                        {result.status === 'success' && <span className="text-green-400 text-xs font-bold">Pronto</span>}
                                        {result.status === 'error' && <span className="text-red-400 text-xs font-bold">Falha</span>}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handlePlayPause(result)}
                                            disabled={result.status !== 'success'}
                                            title={currentlyPlaying?.id === result.id ? 'Pausar' : 'Ouvir'}
                                            className="p-2 rounded-full text-white bg-gray-600 hover:bg-blue-600 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
                                        >
                                           {currentlyPlaying?.id === result.id ? <PauseIcon /> : <PlayIcon />}
                                        </button>
                                        <button
                                            onClick={() => handleDownload(result)}
                                            disabled={result.status !== 'success'}
                                            title="Baixar áudio"
                                            className="p-2 rounded-full text-white bg-gray-600 hover:bg-green-600 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <DownloadIcon />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>
            <footer className="text-center my-8 text-gray-500 text-sm">
                <p>Desenvolvido com React, Tailwind CSS & Gemini API.</p>
            </footer>
        </div>
    );
};

export default App;