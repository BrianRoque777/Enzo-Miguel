import React, { useState, useCallback } from 'react';
import Spinner from './Spinner';

// Declara mammoth como uma variável global para evitar erros do TypeScript
declare const mammoth: any;

interface FileUploadProps {
  onTextExtracted: (text: string) => void;
  disabled: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onTextExtracted, disabled }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (file.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      setError('Por favor, selecione um arquivo .docx (Word).');
      setFileName(null);
      event.target.value = ''; // Reseta o input
      return;
    }

    setIsLoading(true);
    setError(null);
    setFileName(file.name);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      onTextExtracted(result.value);
    } catch (err) {
      console.error('Erro ao processar o arquivo Word:', err);
      setError('Não foi possível ler o conteúdo do arquivo. Tente novamente.');
    } finally {
      setIsLoading(false);
      // Reseta o input para permitir o re-upload do mesmo arquivo
      event.target.value = ''; 
    }
  }, [onTextExtracted]);

  return (
    <div className="bg-gray-700 p-4 rounded-lg border border-dashed border-gray-600 text-center">
        <label htmlFor="file-upload" className={`relative cursor-pointer font-semibold text-blue-400 hover:text-blue-300 transition-colors ${disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <span>Carregar documento Word (.docx)</span>
            <input 
                id="file-upload" 
                name="file-upload" 
                type="file" 
                className="sr-only" 
                accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                disabled={disabled || isLoading}
            />
        </label>
        <p className="text-xs text-gray-500 mt-1">O texto será dividido automaticamente nos blocos abaixo.</p>
        {isLoading && (
            <div className="mt-2 flex items-center justify-center text-sm text-gray-400">
                <Spinner />
                <span className="ml-2">Processando arquivo...</span>
            </div>
        )}
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
        {fileName && !isLoading && !error && <p className="mt-2 text-sm text-green-400">Arquivo "{fileName}" carregado com sucesso.</p>}
    </div>
  );
};

export default FileUpload;
