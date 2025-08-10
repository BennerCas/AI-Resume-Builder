
import React from 'react';
import { AiSparkles } from './ui/AiSparkles';

interface AiEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  originalText: string;
  suggestedText: string;
  isLoading: boolean;
}

export const AiEditModal: React.FC<AiEditModalProps> = ({ isOpen, onClose, onConfirm, originalText, suggestedText, isLoading }) => {
  if (!isOpen) {
    return null;
  }

  const parseText = (text: string) => {
    return text.split('\n').map((line, i) => <p key={i}>{line || <br />}</p>);
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 no-print backdrop-blur-sm">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-4xl space-y-4 border border-gray-700 shadow-2xl shadow-sky-900/20 max-h-[90vh] flex flex-col">
        <h2 className="text-2xl font-bold text-sky-400">Sugerencia de la IA</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow overflow-y-auto">
            {/* Original Text */}
            <div className="bg-gray-900/50 p-4 rounded-md border border-gray-700">
                <h3 className="font-semibold text-lg text-gray-400 mb-2">Original</h3>
                <div className="text-sm text-gray-300 prose prose-sm max-w-none prose-invert prose-p:my-1">{parseText(originalText)}</div>
            </div>
            {/* Suggested Text */}
            <div className="bg-gray-900/50 p-4 rounded-md border border-sky-700">
                <h3 className="font-semibold text-lg text-sky-400 mb-2">Sugerencia</h3>
                <div className="text-sm text-white prose prose-sm max-w-none prose-invert prose-p:my-1">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-full">
                            <AiSparkles isLoading={true} className="w-10 h-10" />
                        </div>
                    ) : (
                        parseText(suggestedText)
                    )}
                </div>
            </div>
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <button onClick={onClose} type="button" className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md">Cancelar</button>
          <button onClick={onConfirm} type="button" disabled={isLoading} className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-md disabled:bg-sky-800 disabled:cursor-not-allowed">
            {isLoading ? "Generando..." : "Usar esta Versión"}
          </button>
        </div>
      </div>
    </div>
  );
};
