
import { ResumeData } from './types';

export const LAYOUT_OPTIONS = [
  { value: 'minimalist', label: 'Minimalista' },
  { value: 'executive', label: 'Ejecutivo' },
  { value: 'creative', label: 'Creativo' },
  { value: 'modern', label: 'Moderno' },
  { value: 'technical', label: 'Técnico' },
  { value: 'infographic', label: 'Infográfico' },
  { value: 'corporate', label: 'Corporativo' },
  { value: 'dual-column', label: 'Columna Dual' },
  { value: 'centered', label: 'Centrado' },
  { value: 'academic', label: 'Académico' },
  { value: 'banner', label: 'Con Banner' },
];

export const INITIAL_RESUME_DATA: ResumeData = {
  personal: {
    name: '',
    title: '',
    email: '',
    phone: '',
    linkedin: '',
    profilePictureUrl: '',
    definingPhrase: '',
  },
  summary: '',
  achievements: '',
  strengths: '',
  skills: '',
  experience: [{ id: crypto.randomUUID(), title: '', company: '', date: '', description: '' }],
  education: [{ id: crypto.randomUUID(), degree: '', school: '', date: '' }],
  style: {
    layout: 'modern',
    sheetColor: '#FFFFFF',
    textColor: '#334155',
    borderColor: '#0ea5e9',
    headerBackgroundType: 'color',
    headerColor: '#0f172a',
    headerImageUrl: '',
  },
  jobDescription: '',
  cvInput: '',
  aiAnalysis: null,
  coverLetter: '',
};
