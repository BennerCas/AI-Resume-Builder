import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ResumeData } from './types';
import { INITIAL_RESUME_DATA } from './constants';
import { ResumeForm } from './components/ResumeForm';
import { ResumePreview } from './components/ResumePreview';

const App: React.FC = () => {
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    try {
        const savedData = localStorage.getItem('resumeData');
        return savedData ? JSON.parse(savedData) : INITIAL_RESUME_DATA;
    } catch (error) {
        console.error("Error loading data from localStorage", error);
        return INITIAL_RESUME_DATA;
    }
  });
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('gemini_api_key') || '');
  const pageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (apiKey) {
        localStorage.setItem('gemini_api_key', apiKey);
    } else {
        localStorage.removeItem('gemini_api_key');
    }
  }, [apiKey]);


  const handleSave = useCallback(() => {
    try {
        localStorage.setItem('resumeData', JSON.stringify(resumeData));
        alert('¡Progreso guardado!');
    } catch (error) {
        console.error("Error saving data to localStorage", error);
        alert('Error al guardar el progreso.');
    }
  }, [resumeData]);

  const handleLoad = useCallback(() => {
    try {
        const savedData = localStorage.getItem('resumeData');
        if (savedData) {
            setResumeData(JSON.parse(savedData));
            alert('¡Progreso cargado!');
        } else {
            alert('No se encontraron datos guardados.');
        }
    } catch (error) {
        console.error("Error loading data from localStorage", error);
        alert('Error al cargar el progreso.');
    }
  }, []);

  const handleReset = useCallback(() => {
    if (window.confirm('¿Estás seguro de que quieres borrar todo y empezar de nuevo?')) {
        setResumeData(INITIAL_RESUME_DATA);
        localStorage.removeItem('resumeData');
    }
  }, []);

  return (
    <>
      <header className="bg-gray-900/80 backdrop-blur-sm sticky top-0 z-20 no-print border-b border-gray-700/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center">
                    <svg className="h-8 w-8 text-sky-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C6.343 4.01 4.5 5.865 4.5 8.25v7.5A2.25 2.25 0 006.75 18h5.25m.75-12h3.75a.75.75 0 01.75.75v3a.75.75 0 01-.75.75h-3.75a.75.75 0 01-.75-.75v-3a.75.75 0 01.75-.75z" /></svg>
                    <h1 className="text-xl md:text-2xl font-bold ml-3">AI Resume Builder</h1>
                </div>
                 <div className="flex items-center gap-2 md:gap-3">
                    <button onClick={handleSave} title="Guardar Progreso" className="text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-md py-2 px-3 transition-colors">Guardar</button>
                    <button onClick={handleLoad} title="Cargar Progreso" className="text-sm font-semibold text-white bg-gray-600 hover:bg-gray-700 rounded-md py-2 px-3 transition-colors">Cargar</button>
                    <button onClick={handleReset} title="Resetear Formulario" className="text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md py-2 px-3 transition-colors">Resetear</button>
                </div>
            </div>
        </div>
      </header>
      <main className="grid grid-cols-1 lg:grid-cols-2 h-full">
        <ResumeForm resumeData={resumeData} setResumeData={setResumeData} apiKey={apiKey} setApiKey={setApiKey} />
        <ResumePreview resumeData={resumeData} pageContainerRef={pageContainerRef} />
      </main>
      <footer className="bg-gray-900/80 text-center p-2 text-sm text-white border-t border-gray-700/50">
        BRAINMARK LAB | DIGITALMAKERS
      </footer>
    </>
  );
};

export default App;