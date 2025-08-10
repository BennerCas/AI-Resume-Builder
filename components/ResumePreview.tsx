import React, { useState } from 'react';
import { ResumeData, PdfMetadata } from '../types';
import { ResumeTemplate } from './templates/ResumeTemplate';
import { PdfMetadataModal } from './PdfMetadataModal';

interface ResumePreviewProps {
  resumeData: ResumeData;
  pageContainerRef: React.RefObject<HTMLDivElement>;
}

declare const html2pdf: any;

export const ResumePreview: React.FC<ResumePreviewProps> = ({ resumeData, pageContainerRef }) => {
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [showCoverLetter, setShowCoverLetter] = useState(true);
    const [extraPages, setExtraPages] = useState(0);
    const [pdfMetadata, setPdfMetadata] = React.useState<PdfMetadata>({
        title: '', author: '', subject: '', keywords: ''
    });

    const handleDownloadClick = () => {
        setPdfMetadata({
            title: `CV - ${resumeData.personal.name} - ${resumeData.personal.title}`,
            author: resumeData.personal.name,
            subject: `Aplicación para el puesto de ${resumeData.personal.title}`,
            keywords: `${resumeData.skills}, CV, Hoja de Vida, ${resumeData.personal.title}`
        });
        setIsModalOpen(true);
    };

    const confirmDownload = (metadata: PdfMetadata) => {
        setIsModalOpen(false);
        const element = pageContainerRef.current;
        if (!element) return;

        const opt = {
          margin: 0,
          filename: `${metadata.title.replace(/ /g, '_')}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas:  { scale: 2, useCORS: true },
          jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        
        html2pdf().from(element).set(opt).toPdf().get('pdf').then((pdf: any) => {
            pdf.setProperties({
                title: metadata.title,
                author: metadata.author,
                subject: metadata.subject,
                keywords: metadata.keywords
            });
        }).save();
    };


  return (
    <div className="preview-container p-4 sm:p-6 lg:p-8 bg-gray-800/50">
        <div id="preview-area" className="w-full h-full">
            <div className="mt-0 mb-4 flex justify-center items-center flex-wrap gap-4 no-print">
                <button onClick={handleDownloadClick} className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-md text-sm">
                    Descargar PDF
                </button>
                 <div className="flex gap-2">
                    <button onClick={() => setExtraPages(p => p + 1)} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md text-sm">Agregar Hoja</button>
                    {extraPages > 0 && <button onClick={() => setExtraPages(p => Math.max(0, p - 1))} className="bg-red-700 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-md text-sm">Quitar Hoja</button>}
                 </div>
                 {resumeData.coverLetter && (
                    <div className="flex items-center">
                        <input
                            id="show-cover-letter"
                            type="checkbox"
                            checked={showCoverLetter}
                            onChange={() => setShowCoverLetter(!showCoverLetter)}
                            className="w-4 h-4 text-sky-600 bg-gray-700 border-gray-600 rounded focus:ring-sky-500"
                        />
                        <label htmlFor="show-cover-letter" className="ml-2 text-sm font-medium text-gray-300">
                           Incluir Carta
                        </label>
                    </div>
                )}
            </div>
            <div id="page-container" ref={pageContainerRef}>
                {resumeData.coverLetter && showCoverLetter && (
                    <ResumeTemplate data={resumeData} isCoverLetter={true} />
                )}
                <ResumeTemplate data={resumeData} />
                {Array.from({ length: extraPages }).map((_, i) => (
                    <div key={`extra-page-${i}`} className="resume-page" style={{ backgroundColor: resumeData.style.sheetColor, color: resumeData.style.textColor }}>
                        <div className="p-10 text-center text-gray-400 italic">Página adicional {i + 1}</div>
                    </div>
                ))}
            </div>
        </div>
        <PdfMetadataModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onConfirm={confirmDownload}
            initialMetadata={pdfMetadata}
        />
    </div>
  );
};