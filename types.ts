
export interface Experience {
  id: string;
  title: string;
  company: string;
  date: string;
  description: string;
}

export interface Education {
  id: string;
  degree: string;
  school: string;
  date: string;
}

export interface StyleSettings {
  layout: string;
  sheetColor: string;
  textColor: string;
  borderColor: string;
  headerBackgroundType: 'color' | 'image';
  headerColor: string;
  headerImageUrl: string;
}

export interface PersonalDetails {
  name: string;
  title: string;
  email: string;
  phone: string;
  linkedin: string;
  profilePictureUrl: string;
  definingPhrase: string;
}

export interface AiAnalysis {
  question1: string;
  question2: string;
  question3: string;
  question4: string;
}

export interface ResumeData {
  personal: PersonalDetails;
  summary: string;
  achievements: string;
  strengths: string;
  skills: string;
  experience: Experience[];
  education: Education[];
  style: StyleSettings;
  jobDescription: string;
  cvInput: string;
  aiAnalysis: AiAnalysis | null;
  coverLetter: string;
}

export interface PdfMetadata {
  title: string;
  author: string;
  subject: string;
  keywords: string;
}

export type AiEditAction = 'rephrase' | 'shorten' | 'expand' | 'tone' | 'grammar';
export type AiToneOption = 'Professional' | 'Enthusiastic' | 'Formal' | 'Concise';
