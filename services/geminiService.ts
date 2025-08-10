
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ResumeData, AiAnalysis } from '../types';

let ai: GoogleGenAI | null = null;
let currentApiKey: string | null = null;

const getAiInstance = (): GoogleGenAI => {
    const apiKey = localStorage.getItem('gemini_api_key');

    if (!apiKey) {
        throw new Error("Por favor, introduce tu clave de API de Google AI en el formulario.");
    }

    if (ai && apiKey === currentApiKey) {
        return ai;
    }

    ai = new GoogleGenAI({ apiKey });
    currentApiKey = apiKey;
    return ai;
};

const handleApiError = (error: unknown): string => {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        if (error.message.includes("API key not valid")) {
            return "Error: La clave de API no es válida. Por favor, revísala.";
        }
        return `Error: ${error.message}`;
    }
    return "Error: No se pudo generar el contenido.";
};


const generateContent = async (prompt: string): Promise<string> => {
    try {
        const localAi = getAiInstance();
        const response: GenerateContentResponse = await localAi.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.5,
                topP: 1,
                topK: 1,
                maxOutputTokens: 8192,
            }
        });
        return response.text.trim();
    } catch (error) {
        return handleApiError(error);
    }
};

const generateJsonContent = async <T,>(prompt: string, responseSchema: any): Promise<T | null> => {
    try {
        const localAi = getAiInstance();
        const response: GenerateContentResponse = await localAi.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.2,
                responseMimeType: "application/json",
                responseSchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as T;
    } catch (error) {
        // We return null and the calling function will handle the UI feedback.
        console.error("Error calling Gemini API for JSON:", error);
        alert(handleApiError(error));
        return null;
    }
};

const createBaseContext = (data: ResumeData): string => {
    return `
Contexto del Candidato:
- Puesto Deseado: ${data.personal.title}
- Habilidades: ${data.skills}
- Experiencia: ${data.experience.map(e => `${e.title} en ${e.company}`).join(', ')}

Contexto de la Oferta Laboral:
${data.jobDescription || "No se proporcionó una descripción del puesto."}

Análisis Estratégico Previo (si existe):
${data.aiAnalysis ? JSON.stringify(data.aiAnalysis) : "No hay análisis previo."}
---
`;
};

// --- Generation Functions ---
export const generateAITitle = (data: ResumeData) => generateContent(`${createBaseContext(data)}\nBasado en el contexto, sugiere un título de puesto conciso y profesional para el candidato. Responde solo con el título.`);
export const generateAIDefiningPhrase = (data: ResumeData) => generateContent(`${createBaseContext(data)}\nBasado en el contexto, genera una frase corta (tagline o lema profesional) que defina al candidato. Responde solo con la frase.`);
export const generateAISummary = (data: ResumeData) => generateContent(`${createBaseContext(data)}\nBasado en el contexto, escribe un resumen profesional de 3 a 4 líneas para el CV del candidato. Enfócate en el valor que puede aportar.`);
export const generateAIAchievements = (data: ResumeData) => generateContent(`${createBaseContext(data)}\nBasado en el contexto, genera una lista de 3 a 4 logros clave cuantificables en formato de viñetas (usando '-').`);
export const generateAIStrengths = (data: ResumeData) => generateContent(`${createBaseContext(data)}\nBasado en el contexto, genera una lista de 4 a 5 fortalezas clave (habilidades blandas y duras) en formato de viñetas (usando '-').`);
export const generateAISkills = (data: ResumeData) => generateContent(`${createBaseContext(data)}\nBasado en el contexto, sugiere una lista de habilidades técnicas y blandas relevantes, separadas por comas. Responde solo con la lista.`);
export const generateAIExperienceDescription = (data: ResumeData, experienceTitle: string) => generateContent(`${createBaseContext(data)}\nGenera una descripción concisa en 3-4 viñetas (usando '-') para el puesto de "${experienceTitle}". Enfócate en logros y responsabilidades clave alineados con la oferta laboral.`);
export const generateAICoverLetter = (data: ResumeData) => generateContent(`${createBaseContext(data)}\nUsando toda la información del candidato y la oferta laboral, escribe una carta de presentación profesional, persuasiva y concisa. Estructúrala en párrafos. Dirígela a "Estimado equipo de contratación". Finaliza con "Atentamente,\n${data.personal.name}". Responde solo con la carta.`);

// --- Text Editing Suite Functions ---
const editTextWithInstruction = async (textToEdit: string, instruction: string, context: string): Promise<string> => {
    const prompt = `${context}\n\nINSTRUCTION: ${instruction}\n\nTEXT TO EDIT:\n---\n${textToEdit}\n---\n\nRespond ONLY with the edited text. Do not add any extra comments or formatting.`;
    return generateContent(prompt);
};

export const rephraseText = (text: string, data: ResumeData) => 
    editTextWithInstruction(text, "Rephrase the following text to be more impactful and professional. Enhance clarity and flow, but keep the core meaning and approximate length the same.", createBaseContext(data));

export const shortenText = (text: string, data: ResumeData) =>
    editTextWithInstruction(text, "Shorten the following text, making it more concise and direct. Remove redundant words and phrases without losing key information or achievements.", createBaseContext(data));
    
export const expandText = (text: string, data: ResumeData) =>
    editTextWithInstruction(text, "Expand on the following text. Add more detail, context, or examples, while maintaining a professional tone and aligning with the provided job description and candidate profile.", createBaseContext(data));

export const changeTone = (text: string, tone: string, data: ResumeData) =>
    editTextWithInstruction(text, `Rewrite the following text to have a ${tone} tone. Adapt the vocabulary and sentence structure accordingly.`, createBaseContext(data));

export const fixGrammar = (text: string, data: ResumeData) =>
    editTextWithInstruction(text, "Correct any spelling mistakes, grammatical errors, and punctuation issues in the following text. Ensure it is clean and professional.", createBaseContext(data));

// --- CV Analysis ---
interface CVAnalysisResponse {
    extractedData: Partial<ResumeData>;
    analysis: AiAnalysis;
}

export const analyzeCVAndJob = (cvText: string, jobDesc: string): Promise<CVAnalysisResponse | null> => {
    const prompt = `Analiza el siguiente CV y la descripción del puesto. Extrae la información en el formato JSON especificado y proporciona un análisis estratégico.

CV del Candidato:
---
${cvText}
---

Descripción del Puesto:
---
${jobDesc}
---

Tu tarea es:
1.  Extraer los datos del CV en la estructura de 'extractedData'.
2.  Responder a las preguntas de 'analysis' basándote en la correspondencia entre el CV y la descripción del puesto. Sé conciso y estratégico en tus respuestas.`;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            extractedData: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    title: { type: Type.STRING },
                    email: { type: Type.STRING },
                    phone: { type: Type.STRING },
                    linkedin: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    skills: { type: Type.STRING, description: "Lista de habilidades separadas por coma" },
                    experience: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING },
                                company: { type: Type.STRING },
                                date: { type: Type.STRING },
                                description: { type: Type.STRING, description: "Descripción del puesto en viñetas" },
                            },
                        },
                    },
                    education: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                degree: { type: Type.STRING },
                                school: { type: Type.STRING },
                                date: { type: Type.STRING },
                            },
                        },
                    },
                },
            },
            analysis: {
                type: Type.OBJECT,
                properties: {
                    question1: { type: Type.STRING, description: "¿Qué puesto se está buscando exactamente y cómo encaja el candidato?" },
                    question2: { type: Type.STRING, description: "¿Qué resultados concretos del CV demuestran que encaja en el rol?" },
                    question3: { type: Type.STRING, description: "¿Qué habilidades y fortalezas clave del candidato son más relevantes para la oferta?" },
                    question4: { type: Type.STRING, description: "¿Qué logros específicos indican lo que podría conseguir en el futuro en esta empresa?" },
                },
            },
        },
    };

    return generateJsonContent<CVAnalysisResponse>(prompt, responseSchema);
};