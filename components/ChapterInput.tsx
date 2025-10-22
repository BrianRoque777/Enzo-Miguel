import React from 'react';

interface ChapterInputProps {
  chapterNumber: number;
  onChapterChange: (chapter: number) => void;
  disabled: boolean;
}

const ChapterInput: React.FC<ChapterInputProps> = ({ chapterNumber, onChapterChange, disabled }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    // Only update if the parsed value is a valid number greater than 0
    if (!isNaN(value) && value > 0) {
      onChapterChange(value);
    } else if (e.target.value === '') {
      // Allow the user to clear the input, but we won't update the state to an invalid value.
      // The onBlur handler will reset it to 1 if left empty.
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // If the input is empty or less than 1 on blur, reset it to 1
    if (e.target.value === '' || parseInt(e.target.value, 10) < 1) {
        onChapterChange(1);
    }
  };

  return (
    <div>
      <label htmlFor="chapter-input" className="block text-lg font-semibold text-gray-200 mb-3">
        Número do Capítulo
      </label>
      <input
        id="chapter-input"
        type="number"
        value={chapterNumber}
        onChange={handleChange}
        onBlur={handleBlur}
        min="1"
        disabled={disabled}
        className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:outline-none transition disabled:opacity-50"
        placeholder="Ex: 1"
      />
    </div>
  );
};

export default ChapterInput;
