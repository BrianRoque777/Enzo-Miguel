import React from 'react';
import Spinner from './Spinner';

interface TextBlockProps {
  index: number;
  value: string;
  chapter: number;
  part: number;
  onChange: (index: number, value:string) => void;
  isProcessing: boolean;
  softCharLimit: number;
  hardCharLimit: number;
}

const ClearIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
        <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
    </svg>
);

const TextBlock: React.FC<TextBlockProps> = ({ index, value, chapter, part, onChange, isProcessing, softCharLimit, hardCharLimit }) => {
  const charCount = value.length;
  const isOverHardLimit = charCount > hardCharLimit;
  const isOverSoftLimit = charCount > softCharLimit && !isOverHardLimit;

  const getBorderColor = () => {
    if (isProcessing) return 'ring-2 ring-blue-500 shadow-lg';
    if (isOverHardLimit) return 'ring-2 ring-red-500';
    if (isOverSoftLimit) return 'ring-2 ring-yellow-500';
    return 'border-gray-700';
  };

  const getTextColor = () => {
    if (isOverHardLimit) return 'text-red-400 font-bold';
    if (isOverSoftLimit) return 'text-yellow-400';
    return 'text-gray-400';
  }

  return (
    <div className="w-full space-y-2 transition-opacity duration-300" style={{ opacity: isProcessing ? 1 : 0.9 }}>
      <label htmlFor={`text-input-${index}`} className="block text-md font-semibold text-gray-300">
        Capítulo {chapter} - Parte {part}
      </label>
      <div className={`relative group transition-all duration-200 rounded-md ${getBorderColor()}`}>
        <textarea
          id={`text-input-${index}`}
          value={value}
          onChange={(e) => onChange(index, e.target.value)}
          placeholder="Digite ou cole seu texto aqui..."
          className="w-full h-32 p-4 pr-10 bg-gray-900 border border-transparent rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow duration-200 text-gray-300 resize-y disabled:opacity-50"
          disabled={isProcessing}
        />
        {value.length > 0 && !isProcessing && (
          <button
            onClick={() => onChange(index, '')}
            title="Limpar texto"
            aria-label="Limpar texto"
            className="absolute top-3 right-3 p-1 rounded-full text-gray-400 hover:text-white hover:bg-gray-600 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <ClearIcon />
          </button>
        )}
        {isProcessing && (
            <div className="absolute inset-0 bg-gray-900/70 flex items-center justify-center rounded-md pointer-events-none">
                <div className="flex flex-col items-center">
                    <Spinner />
                    <span className="text-sm text-blue-300 mt-2">Processando...</span>
                </div>
            </div>
        )}
      </div>
      <div className={`text-sm text-right px-2 font-mono ${getTextColor()}`}>
        {isOverHardLimit && `Limite excedido! `}
        <span>{charCount} / {softCharLimit}</span>
      </div>
    </div>
  );
};

export default TextBlock;
