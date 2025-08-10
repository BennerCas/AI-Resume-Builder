import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ResumeData, Experience, Education, AiEditAction, AiToneOption } from '../types';
import { LAYOUT_OPTIONS } from '../constants';
import * as geminiService from '../services/geminiService';
import { AiSparkles } from './ui/AiSparkles';
import { AiEditModal } from './AiEditModal';

interface ResumeFormProps {
  resumeData: ResumeData;
  setResumeData: React.Dispatch<React.SetStateAction<ResumeData>>;
  apiKey: string;
  setApiKey: (key: string) => void;
}

const SectionWrapper: React.FC<{ title: string, children: React.ReactNode, className?: string, headerContent?: React.ReactNode }> = ({ title, children, className, headerContent }) => (
    <div className={className}>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-sky-400">{title}</h2>
            {headerContent}
        </div>
        <div className="p-4 border border-gray-700 rounded-md glassmorphism space-y-4">
            {children}
        </div>
    </div>
);

const AiButton: React.FC<{ onClick: () => void, title: string, disabled?: boolean, isLoading?: boolean }> = ({ onClick, title, disabled, isLoading: externalLoading }) => {
    const [isLoading, setIsLoading] = useState(false);
    const loading = externalLoading !== undefined ? externalLoading : isLoading;

    const handleClick = async () => {
        setIsLoading(true);
        try {
            await onClick();
        } catch (error) {
            alert(error instanceof Error ? error.message : "An unknown error occurred");
        }
        setIsLoading(false);
    };

    return (
        <button type="button" onClick={handleClick} disabled={loading || disabled} title={title} className="p-2 bg-blue-800 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-md transition-colors">
            <AiSparkles isLoading={loading} />
        </button>
    );
};


export const ResumeForm: React.FC<ResumeFormProps> = ({ resumeData, setResumeData, apiKey, setApiKey }) => {
    const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const [isIntroVisible, setIsIntroVisible] = useState(true);
    const menuRef = useRef<HTMLDivElement>(null);

    const [editModalState, setEditModalState] = useState({
      isOpen: false,
      isLoading: false,
      originalText: '',
      suggestedText: '',
      fieldId: '',
      experienceId: null as string | null,
    });
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setActiveMenu(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleDataChange = <T extends keyof ResumeData>(field: T, value: ResumeData[T]) => {
        setResumeData(prev => ({ ...prev, [field]: value }));
    };

    const handlePersonalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setResumeData(prev => ({ ...prev, personal: { ...prev.personal, [id]: value } }));
    };

    const handleStyleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setResumeData(prev => ({ ...prev, style: { ...prev.style, [id]: value } }));
    };
    
    const handleRadioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
         const { name, value } = e.target;
         setResumeData(prev => ({...prev, style: {...prev.style, [name]: value}}));
    }

    const handleDynamicChange: {
        (section: 'experience', id: string, field: keyof Experience, value: string): void;
        (section: 'education', id: string, field: keyof Education, value: string): void;
    } = (
        section: 'experience' | 'education',
        id: string,
        field: string,
        value: string
    ) => {
        setResumeData(prev => {
            if (section === 'experience') {
                const updatedList = prev.experience.map(item =>
                    item.id === id ? { ...item, [field as keyof Experience]: value } : item
                );
                return { ...prev, experience: updatedList };
            } else { // section === 'education'
                const updatedList = prev.education.map(item =>
                    item.id === id ? { ...item, [field as keyof Education]: value } : item
                );
                return { ...prev, education: updatedList };
            }
        });
    };
    
    const addDynamicItem = (section: 'experience' | 'education') => {
        const newItem = section === 'experience'
            ? { id: crypto.randomUUID(), title: '', company: '', date: '', description: '' }
            : { id: crypto.randomUUID(), degree: '', school: '', date: '' };
        setResumeData(prev => ({ ...prev, [section]: [...prev[section], newItem] }));
    };
    
    const removeDynamicItem = (section: 'experience' | 'education', id: string) => {
        const list = resumeData[section];
        setResumeData(prev => ({ ...prev, [section]: list.filter(item => item.id !== id) }));
    };
    
    const closeEditModal = () => {
        setEditModalState({ isOpen: false, isLoading: false, originalText: '', suggestedText: '', fieldId: '', experienceId: null });
    };
    
    const acceptEdit = () => {
        const { fieldId, experienceId, suggestedText } = editModalState;
        if (experienceId) {
            handleDynamicChange('experience', experienceId, 'description', suggestedText);
        } else {
            handleDataChange(fieldId as keyof ResumeData, suggestedText);
        }
        closeEditModal();
    };

    const handleEditAction = useCallback(async (field: string, action: AiEditAction, option: AiToneOption | string = '') => {
        setActiveMenu(null);
        let originalText: string;
        let experienceId: string | null = null;
    
        if (field.startsWith('experience.description.')) {
            experienceId = field.split('.')[2];
            const exp = resumeData.experience.find(e => e.id === experienceId);
            originalText = exp ? exp.description : '';
        } else {
            originalText = resumeData[field as keyof ResumeData] as string;
        }

        setEditModalState({ isOpen: true, isLoading: true, originalText, suggestedText: 'Generando...', fieldId: field, experienceId });

        try {
            let result = '';
            switch(action) {
                case 'rephrase': result = await geminiService.rephraseText(originalText, resumeData); break;
                case 'shorten': result = await geminiService.shortenText(originalText, resumeData); break;
                case 'expand': result = await geminiService.expandText(originalText, resumeData); break;
                case 'grammar': result = await geminiService.fixGrammar(originalText, resumeData); break;
                case 'tone': result = await geminiService.changeTone(originalText, option, resumeData); break;
            }
            setEditModalState(prev => ({ ...prev, isLoading: false, suggestedText: result }));
        } catch (error) {
            console.error("Error performing AI edit action:", error);
            const errorMessage = error instanceof Error ? error.message : "Error al generar sugerencia.";
            setEditModalState(prev => ({ ...prev, isLoading: false, suggestedText: errorMessage }));
        }
    }, [resumeData]);

    const runAIGeneration = useCallback(async (
        key: keyof ResumeData['personal'] | keyof ResumeData | `experience.description.${string}`,
        generator: (data: ResumeData, ...args: any[]) => Promise<string>,
        ...args: any[]
    ) => {
        setLoadingStates(prev => ({ ...prev, [key.toString()]: true }));
        const result = await generator(resumeData, ...args);
        
        if (key.toString().startsWith('experience.description.')) {
            const id = key.toString().split('.')[2];
            handleDynamicChange('experience', id, 'description', result);
        } else if (key in resumeData.personal) {
            setResumeData(prev => ({ ...prev, personal: { ...prev.personal, [key]: result } }));
        } else {
            handleDataChange(key as keyof ResumeData, result);
        }

        setLoadingStates(prev => ({ ...prev, [key.toString()]: false }));
    }, [resumeData, setResumeData]);
    
    const handleAnalyzeCv = async () => {
        if (!resumeData.cvInput) {
            alert("Por favor, pega el texto de tu CV.");
            return;
        }
        setLoadingStates(prev => ({ ...prev, analyzeCv: true }));
        try {
            const result = await geminiService.analyzeCVAndJob(resumeData.cvInput, resumeData.jobDescription);
            if (result) {
                setResumeData(prev => ({
                    ...prev,
                    personal: { ...prev.personal, ...result.extractedData.personal },
                    summary: result.extractedData.summary || prev.summary,
                    skills: (Array.isArray(result.extractedData.skills) ? result.extractedData.skills.join(', ') : result.extractedData.skills) || prev.skills,
                    experience: result.extractedData.experience?.map(e => ({...e, id: crypto.randomUUID()})) || prev.experience,
                    education: result.extractedData.education?.map(e => ({...e, id: crypto.randomUUID()})) || prev.education,
                    aiAnalysis: result.analysis,
                }));
            }
        } catch (error) {
            alert(error instanceof Error ? error.message : "An unknown error occurred during analysis.");
        }
        setLoadingStates(prev => ({ ...prev, analyzeCv: false }));
    };

    const AiAssistedField: React.FC<{
        fieldId: keyof ResumeData | `experience.description.${string}`;
        title: string;
        value: string;
        onChange: (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => void;
        onGenerate: () => Promise<void>;
        generatorLoading: boolean;
        isTextarea?: boolean;
    }> = ({ fieldId, title, value, onChange, onGenerate, generatorLoading, isTextarea = true }) => {
        const TONE_OPTIONS: AiToneOption[] = ['Professional', 'Enthusiastic', 'Formal', 'Concise'];
        const isMenuOpen = activeMenu === fieldId;
        const toggleMenu = (e: React.MouseEvent) => {
            e.stopPropagation();
            setActiveMenu(isMenuOpen ? null : fieldId);
        };

        return (
            <div>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xl font-bold text-sky-500">{title}</h3>
                    <div className="flex items-center gap-2">
                         <div className="relative" ref={isMenuOpen ? menuRef : null}>
                            <button type="button" onClick={toggleMenu} title="Editar con IA" className="p-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-sky-400">
                                    <path d="m3.1 14.962 1.414-1.414 2.828 2.828-1.414 1.414a2 2 0 0 1-2.828 0l-2.828-2.828a2 2 0 0 1 0-2.828l9.192-9.192a2 2 0 0 1 2.828 0l2.828 2.828a2 2 0 0 1 0 2.828l-6.364 6.364-4.242-4.242Z" />
                                    <path d="m15.939 12.061 2.828-2.828a2 2 0 0 0 0-2.828L15.94 3.578a2 2 0 0 0-2.828 0L12.06 6.407l3.878 3.878V12.06Z" />
                                    <path fillRule="evenodd" d="M3.828 2.172a.5.5 0 0 1 .707 0l2.122 2.121a.5.5 0 0 1-.707.707L3.828 2.879a.5.5 0 0 1 0-.707ZM8.828 7.172a.5.5 0 0 1 .707 0l2.122 2.121a.5.5 0 1 1-.707.707l-2.121-2.12a.5.5 0 0 1 0-.708Z" clipRule="evenodd" />
                                </svg>
                            </button>
                            {isMenuOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded-md shadow-lg z-20 py-1 text-white">
                                    <a onClick={() => handleEditAction(fieldId, 'rephrase')} className="block px-4 py-2 text-sm hover:bg-sky-600 cursor-pointer">Reformular</a>
                                    <a onClick={() => handleEditAction(fieldId, 'shorten')} className="block px-4 py-2 text-sm hover:bg-sky-600 cursor-pointer">Acortar</a>
                                    <a onClick={() => handleEditAction(fieldId, 'expand')} className="block px-4 py-2 text-sm hover:bg-sky-600 cursor-pointer">Expandir</a>
                                    <a onClick={() => handleEditAction(fieldId, 'grammar')} className="block px-4 py-2 text-sm hover:bg-sky-600 cursor-pointer">Corregir Gramática</a>
                                    <div className="border-t border-gray-700 my-1"></div>
                                    <div className="px-4 py-2 text-sm text-gray-400">Cambiar Tono</div>
                                    {TONE_OPTIONS.map(tone => (
                                        <a key={tone} onClick={() => handleEditAction(fieldId, 'tone', tone)} className="block px-4 py-2 text-sm hover:bg-sky-600 cursor-pointer pl-6">&#8227; {tone}</a>
                                    ))}
                                </div>
                            )}
                        </div>
                        <AiButton onClick={onGenerate} title={`Generar ${title} con IA`} isLoading={generatorLoading}/>
                    </div>
                </div>
                 {isTextarea ? (
                    <textarea id={fieldId} value={value} onChange={onChange} className="input-field w-full h-24"></textarea>
                ) : (
                    <input type="text" id={fieldId} value={value as string} onChange={onChange} className="input-field w-full" />
                )}
            </div>
        )
    };

    return (
        <div className="form-container p-4 sm:p-6 lg:p-8 no-print">
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                
                <SectionWrapper
                    title="Bienvenido al AI Resume Builder"
                    headerContent={
                        <button onClick={() => setIsIntroVisible(!isIntroVisible)} title={isIntroVisible ? "Ocultar" : "Mostrar"} className="text-gray-400 hover:text-white transition-transform duration-300" style={{ transform: isIntroVisible ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </button>
                    }>
                    {isIntroVisible && (
                        <div className="space-y-3 text-gray-300 text-sm animate-fade-in">
                            <p>Esta herramienta te ayuda a crear un CV y una carta de presentación impactantes utilizando el poder de la IA.</p>
                            <h3 className="font-bold text-sky-500 pt-2">¿Cómo funciona?</h3>
                            <ol className="list-decimal list-inside space-y-2">
                                <li><strong>Configura tu API:</strong> Pega tu clave de Google AI Studio en el campo de abajo. Es esencial para activar las funciones de IA.</li>
                                <li><strong>Elige tu Estilo:</strong> Personaliza el diseño, los colores y la estructura de tu CV para que se adapte a tu personalidad.</li>
                                <li><strong>Analiza y Autocompleta:</strong> Pega una descripción de puesto y tu CV actual. La IA analizará la información para darte sugerencias personalizadas y autocompletar el formulario.</li>
                                <li><strong>Genera Contenido con IA:</strong> Usa los botones con el ícono de chispas ✨ para generar automáticamente secciones enteras de tu CV.</li>
                                <li><strong>Edita con Precisión:</strong> Usa el ícono de la varita mágica 🪄 para reformular, acortar, expandir o mejorar cualquier texto.</li>
                                <li><strong>Descarga en PDF:</strong> Cuando estés listo, descarga tu nuevo CV y carta de presentación en formato PDF profesional.</li>
                            </ol>
                        </div>
                    )}
                </SectionWrapper>

                <SectionWrapper title="Paso 1: Configuración">
                    <div>
                        <label htmlFor="api-key" className="block text-sm font-medium text-gray-300 mb-1">Clave de API de Gemini</label>
                         <p className="text-xs text-gray-400 mb-2">
                            Tu clave de API de Google AI Studio es necesaria para usar las funciones de IA. Se guarda de forma segura en el almacenamiento local de tu navegador.
                        </p>
                        <input
                            type="password"
                            id="api-key"
                            placeholder="Pega tu clave de API aquí"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            className="w-full mt-1 bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                    </div>
                </SectionWrapper>
                
                <SectionWrapper title="Paso 2: Diseño y Estilo">
                     <select id="layout" value={resumeData.style.layout} onChange={handleStyleChange} className="w-full bg-gray-800/50 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-sky-500 focus:outline-none">
                         {LAYOUT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                     </select>
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Color Pickers */}
                        {['sheetColor', 'textColor', 'borderColor', 'headerColor'].map(id => (
                             <div key={id} className="space-y-2">
                                <label className="text-sm font-medium text-gray-400 capitalize">{id.replace('Color', ' Color')}</label>
                                <div className="flex items-center gap-2">
                                    <input type="color" id={`${id}Picker`} value={resumeData.style[id as keyof typeof resumeData.style] as string} onChange={e => handleStyleChange({ target: { id, value: e.target.value } } as any)} className="rounded-md cursor-pointer"/>
                                    <input type="text" id={id} value={resumeData.style[id as keyof typeof resumeData.style] as string} onChange={handleStyleChange} className="w-full bg-gray-800/50 border border-gray-600 rounded-md p-2"/>
                                </div>
                            </div>
                        ))}
                     </div>
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-400">Fondo Encabezado</label>
                        <div className="flex gap-4">
                            <label className="flex items-center"><input type="radio" name="headerBackgroundType" value="color" checked={resumeData.style.headerBackgroundType === 'color'} onChange={handleRadioChange} className="form-radio h-4 w-4 text-sky-600 bg-gray-700 border-gray-600"/><span className="ml-2 text-sm">Color</span></label>
                            <label className="flex items-center"><input type="radio" name="headerBackgroundType" value="image" checked={resumeData.style.headerBackgroundType === 'image'} onChange={handleRadioChange} className="form-radio h-4 w-4 text-sky-600 bg-gray-700 border-gray-600"/><span className="ml-2 text-sm">Imagen</span></label>
                        </div>
                    </div>
                     {resumeData.style.headerBackgroundType === 'image' && (
                        <div className="space-y-2">
                            <label htmlFor="headerImageUrl" className="text-sm font-medium text-gray-400">URL de Imagen</label>
                            <input type="url" id="headerImageUrl" value={resumeData.style.headerImageUrl} onChange={handleStyleChange} placeholder="https://example.com/bg.jpg" className="w-full bg-gray-800/50 border border-gray-600 rounded-md p-2"/>
                        </div>
                     )}
                </SectionWrapper>

                <SectionWrapper title="Paso 3: Analizar Oferta Laboral (Opcional)">
                    <p className="text-sm text-gray-400">Pega la descripción del puesto para que la IA adapte sus sugerencias.</p>
                    <textarea id="job-description" value={resumeData.jobDescription} onChange={(e) => handleDataChange('jobDescription', e.target.value)} placeholder="Pega la descripción completa del puesto aquí..." className="w-full bg-gray-800/50 border border-gray-600 rounded-md p-3 h-32 focus:ring-1 focus:ring-sky-500 focus:outline-none"></textarea>
                </SectionWrapper>

                <SectionWrapper title="Paso 4: Extraer de tu CV (Opcional)">
                    <p className="text-sm text-gray-400">Pega tu CV actual para autocompletar el formulario y obtener un análisis estratégico.</p>
                    <textarea id="cv-paste-area" value={resumeData.cvInput} onChange={e => handleDataChange('cvInput', e.target.value)} placeholder="Pega el texto de tu CV aquí..." className="w-full bg-gray-800/50 border border-gray-600 rounded-md p-3 h-32 focus:ring-1 focus:ring-sky-500 focus:outline-none"></textarea>
                    <button type="button" onClick={handleAnalyzeCv} disabled={loadingStates.analyzeCv || !apiKey} className="w-full bg-indigo-700 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-md transition duration-300 flex items-center justify-center gap-2 disabled:bg-indigo-900 disabled:cursor-not-allowed">
                        {loadingStates.analyzeCv ? <AiSparkles isLoading={true} /> : 'Analizar y Autocompletar'}
                    </button>
                </SectionWrapper>
                
                {resumeData.aiAnalysis && (
                <SectionWrapper title="Análisis Estratégico de la IA">
                    <div className="space-y-3 text-sm">
                        <p><strong>1. Posición y Encaje:</strong><br/>{resumeData.aiAnalysis.question1}</p>
                        <p><strong>2. Resultados Clave:</strong><br/>{resumeData.aiAnalysis.question2}</p>
                        <p><strong>3. Fortalezas Relevantes:</strong><br/>{resumeData.aiAnalysis.question3}</p>
                        <p><strong>4. Potencial Futuro:</strong><br/>{resumeData.aiAnalysis.question4}</p>
                    </div>
                </SectionWrapper>
                )}

                <SectionWrapper title="Paso 5: Completa y Edita tu Información">
                    <h3 className="text-xl font-bold text-sky-500 mb-3">Detalles Personales</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" id="name" placeholder="Nombre Completo" value={resumeData.personal.name} onChange={handlePersonalChange} className="input-field" required />
                         <div className="flex items-center gap-2">
                             <input type="text" id="title" placeholder="Título del Puesto" value={resumeData.personal.title} onChange={handlePersonalChange} className="input-field flex-grow" required />
                             <AiButton onClick={() => runAIGeneration('title', geminiService.generateAITitle)} title="Sugerir con IA" isLoading={loadingStates['title']} disabled={!apiKey} />
                         </div>
                         <input type="email" id="email" placeholder="Correo Electrónico" value={resumeData.personal.email} onChange={handlePersonalChange} className="input-field" required />
                         <input type="tel" id="phone" placeholder="Número de Teléfono" value={resumeData.personal.phone} onChange={handlePersonalChange} className="input-field" />
                         <input type="url" id="linkedin" placeholder="URL Perfil de LinkedIn" value={resumeData.personal.linkedin} onChange={handlePersonalChange} className="input-field" />
                         <input type="url" id="profilePictureUrl" placeholder="URL de Foto de Perfil" value={resumeData.personal.profilePictureUrl} onChange={handlePersonalChange} className="input-field" />
                     </div>
                     <div className="flex items-center gap-2 mt-4">
                        <input type="text" id="definingPhrase" placeholder="Frase clave que te defina" value={resumeData.personal.definingPhrase} onChange={handlePersonalChange} className="input-field flex-grow" />
                        <AiButton onClick={() => runAIGeneration('definingPhrase', geminiService.generateAIDefiningPhrase)} title="Generar Frase con IA" isLoading={loadingStates['definingPhrase']} disabled={!apiKey}/>
                    </div>

                    {[
                        { id: 'summary', title: 'Resumen', generator: geminiService.generateAISummary },
                        { id: 'achievements', title: 'Logros Clave', generator: geminiService.generateAIAchievements },
                        { id: 'strengths', title: 'Fortalezas Clave', generator: geminiService.generateAIStrengths },
                    ].map(({ id, title, generator }) => (
                         <AiAssistedField
                            key={id}
                            fieldId={id as keyof ResumeData}
                            title={title}
                            value={resumeData[id as keyof ResumeData] as string}
                            onChange={e => handleDataChange(id as keyof ResumeData, e.target.value)}
                            onGenerate={() => runAIGeneration(id as keyof ResumeData, generator)}
                            generatorLoading={loadingStates[id]}
                         />
                    ))}
                    
                    <AiAssistedField
                        fieldId="skills"
                        title="Habilidades"
                        value={resumeData.skills}
                        onChange={(e: any) => handleDataChange('skills', e.target.value)}
                        onGenerate={() => runAIGeneration('skills', geminiService.generateAISkills)}
                        generatorLoading={loadingStates.skills}
                        isTextarea={false}
                    />

                    <div>
                        <h3 className="text-xl font-bold text-sky-500 mb-3">Experiencia</h3>
                        <div className="space-y-4">
                        {resumeData.experience.map(exp => (
                            <div key={exp.id} className="p-4 border border-gray-700 rounded-md glassmorphism relative">
                                <button onClick={() => removeDynamicItem('experience', exp.id)} className="absolute top-2 right-2 text-gray-500 hover:text-red-500">&times;</button>
                                <input type="text" placeholder="Título" value={exp.title} onChange={e => handleDynamicChange('experience', exp.id, 'title', e.target.value)} className="input-field w-full mb-2"/>
                                <input type="text" placeholder="Empresa" value={exp.company} onChange={e => handleDynamicChange('experience', exp.id, 'company', e.target.value)} className="input-field w-full mb-2"/>
                                <input type="text" placeholder="Fechas" value={exp.date} onChange={e => handleDynamicChange('experience', exp.id, 'date', e.target.value)} className="input-field w-full mb-2"/>
                                <AiAssistedField
                                    fieldId={`experience.description.${exp.id}`}
                                    title="Descripción"
                                    value={exp.description}
                                    onChange={e => handleDynamicChange('experience', exp.id, 'description', e.target.value)}
                                    onGenerate={() => runAIGeneration(`experience.description.${exp.id}`, geminiService.generateAIExperienceDescription, exp.title)}
                                    generatorLoading={loadingStates[`experience.description.${exp.id}`]}
                                />
                            </div>
                        ))}
                        </div>
                        <button type="button" onClick={() => addDynamicItem('experience')} className="mt-4 text-sky-400 hover:text-sky-300 font-semibold">+ Añadir Experiencia</button>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-sky-500 mb-3">Educación</h3>
                        <div className="space-y-4">
                        {resumeData.education.map(edu => (
                            <div key={edu.id} className="p-4 border border-gray-700 rounded-md glassmorphism relative">
                                <button onClick={() => removeDynamicItem('education', edu.id)} className="absolute top-2 right-2 text-gray-500 hover:text-red-500">&times;</button>
                                <input type="text" placeholder="Título" value={edu.degree} onChange={e => handleDynamicChange('education', edu.id, 'degree', e.target.value)} className="input-field w-full mb-2"/>
                                <input type="text" placeholder="Institución" value={edu.school} onChange={e => handleDynamicChange('education', edu.id, 'school', e.target.value)} className="input-field w-full mb-2"/>
                                <input type="text" placeholder="Fechas" value={edu.date} onChange={e => handleDynamicChange('education', edu.id, 'date', e.target.value)} className="input-field w-full mb-2"/>
                            </div>
                        ))}
                        </div>
                        <button type="button" onClick={() => addDynamicItem('education')} className="mt-4 text-sky-400 hover:text-sky-300 font-semibold">+ Añadir Educación</button>
                    </div>
                     <div className="pt-4">
                        <button type="button" onClick={() => runAIGeneration('coverLetter', geminiService.generateAICoverLetter)} disabled={loadingStates.coverLetter || !apiKey} className="w-full bg-blue-800 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 flex items-center justify-center gap-2 disabled:bg-blue-900 disabled:cursor-not-allowed">
                           {loadingStates.coverLetter ? <AiSparkles isLoading={true}/> : 'Generar Carta de Presentación con IA'}
                        </button>
                     </div>
                </SectionWrapper>
            </form>
            <AiEditModal 
                isOpen={editModalState.isOpen}
                onClose={closeEditModal}
                onConfirm={acceptEdit}
                originalText={editModalState.originalText}
                suggestedText={editModalState.suggestedText}
                isLoading={editModalState.isLoading}
            />
        </div>
    );
};