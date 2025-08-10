
import React from 'react';
import { PdfMetadata } from '../types';

interface PdfMetadataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (metadata: PdfMetadata) => void;
  initialMetadata: PdfMetadata;
}

export const PdfMetadataModal: React.FC<PdfMetadataModalProps> = ({ isOpen, onClose, onConfirm, initialMetadata }) => {
  const [metadata, setMetadata] = React.useState<PdfMetadata>(initialMetadata);

  React.useEffect(() => {
    setMetadata(initialMetadata);
  }, [initialMetadata]);

  if (!isOpen) {
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setMetadata(prev => ({ ...prev, [id.replace('pdf-', '')]: value }));
  };
  
  const handleConfirm = () => {
    onConfirm(metadata);
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 no-print">
      <div className="bg-gray-800 rounded-lg p-8 w-full max-w-md space-y-4">
        <h2 className="text-2xl font-bold text-sky-400">Editar Metadatos del PDF</h2>
        <div>
          <label htmlFor="pdf-title" className="block text-sm font-medium text-gray-400">Título</label>
          <input type="text" id="pdf-title" value={metadata.title} onChange={handleChange} className="w-full mt-1 bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-sky-500 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="pdf-author" className="block text-sm font-medium text-gray-400">Autor</label>
          <input type="text" id="pdf-author" value={metadata.author} onChange={handleChange} className="w-full mt-1 bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-sky-500 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="pdf-subject" className="block text-sm font-medium text-gray-400">Asunto</label>
          <input type="text" id="pdf-subject" value={metadata.subject} onChange={handleChange} className="w-full mt-1 bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-sky-500 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="pdf-keywords" className="block text-sm font-medium text-gray-400">Palabras Clave (separadas por coma)</label>
          <input type="text" id="pdf-keywords" value={metadata.keywords} onChange={handleChange} className="w-full mt-1 bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-sky-500 focus:outline-none" />
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <button onClick={onClose} type="button" className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md">Cancelar</button>
          <button onClick={handleConfirm} type="button" className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-md">Confirmar y Descargar</button>
        </div>
      </div>
    </div>
  );
};
