
import React from 'react';
import { ResumeData } from '../../types';

interface ResumeTemplateProps {
  data: ResumeData;
  isCoverLetter?: boolean;
}

const getContrastColor = (hex: string): string => {
    if (!hex) return '#000000';
    if (hex.startsWith('#')) hex = hex.slice(1);
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    const r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
    return (r * 0.299 + g * 0.587 + b * 0.114) > 186 ? '#000000' : '#FFFFFF';
};

const parseAndStyleText = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, index) => {
        line = line.trim();
        if (line.startsWith('- ')) {
            return <li key={index} className="ml-4 list-disc">{line.substring(2)}</li>;
        }
        return <p key={index} className="mb-2">{line}</p>;
    });
};

const Section: React.FC<{ title: string; children: React.ReactNode; borderColor: string }> = ({ title, children, borderColor }) => (
    <div className="mb-4">
        <h2 className="text-lg font-bold font-slab border-b-2" style={{ borderColor }}>{title.toUpperCase()}</h2>
        <div className="mt-2 text-sm">
            {children}
        </div>
    </div>
);

const BannerLayout: React.FC<ResumeTemplateProps> = ({ data }) => {
    const headerStyle: React.CSSProperties = data.style.headerBackgroundType === 'image' && data.style.headerImageUrl
        ? { backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('${data.style.headerImageUrl}')`, backgroundSize: 'cover', backgroundPosition: 'center' }
        : { backgroundColor: data.style.headerColor };
    const headerTextColor = getContrastColor(data.style.headerColor);

    return (
        <div className="flex flex-col h-full" style={{ fontFamily: 'Inter' }}>
            <header className="p-8 text-center" style={{ ...headerStyle, color: headerTextColor }}>
                {data.personal.profilePictureUrl && <img src={data.personal.profilePictureUrl} alt={data.personal.name} className="w-32 h-32 rounded-full mx-auto mb-4 object-cover border-4" style={{ borderColor: data.style.borderColor }} />}
                <h1 className="text-4xl font-bold font-slab">{data.personal.name}</h1>
                <h2 className="text-xl font-light">{data.personal.title}</h2>
                <p className="mt-2 italic">"{data.personal.definingPhrase}"</p>
            </header>
            <div className="flex-grow p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                <aside className="md:col-span-1">
                    <Section title="Contacto" borderColor={data.style.borderColor}>
                        <p>{data.personal.phone}</p>
                        <p>{data.personal.email}</p>
                        <p className="break-all">{data.personal.linkedin}</p>
                    </Section>
                    <Section title="Habilidades" borderColor={data.style.borderColor}>
                        <div className="flex flex-wrap gap-2">
                           {data.skills.split(',').map(s => s.trim()).filter(s => s).map(skill => <span key={skill} className="bg-gray-200 text-gray-800 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full">{skill}</span>)}
                        </div>
                    </Section>
                    <Section title="Educación" borderColor={data.style.borderColor}>
                        {data.education.map(edu => (
                            <div key={edu.id} className="mb-2">
                                <h3 className="font-bold">{edu.degree}</h3>
                                <p className="italic">{edu.school}</p>
                                <p className="text-xs">{edu.date}</p>
                            </div>
                        ))}
                    </Section>
                </aside>
                <main className="md:col-span-2">
                    <Section title="Resumen Profesional" borderColor={data.style.borderColor}>
                        {parseAndStyleText(data.summary)}
                    </Section>
                    <Section title="Experiencia Laboral" borderColor={data.style.borderColor}>
                        {data.experience.map(exp => (
                            <div key={exp.id} className="mb-4">
                                <h3 className="font-bold">{exp.title}</h3>
                                <p className="italic">{exp.company} | {exp.date}</p>
                                <div className="prose prose-sm max-w-none">{parseAndStyleText(exp.description)}</div>
                            </div>
                        ))}
                    </Section>
                     <Section title="Logros Clave" borderColor={data.style.borderColor}>
                        {parseAndStyleText(data.achievements)}
                    </Section>
                </main>
            </div>
        </div>
    );
};

const DualColumnLayout: React.FC<ResumeTemplateProps> = ({ data }) => {
    const leftBgColor = data.style.headerColor;
    const leftTextColor = getContrastColor(data.style.headerColor);

    return (
        <div className="flex h-full font-sans">
            <aside className="w-1/3 p-6" style={{ backgroundColor: leftBgColor, color: leftTextColor }}>
                {data.personal.profilePictureUrl && <img src={data.personal.profilePictureUrl} alt={data.personal.name} className="w-32 h-32 rounded-full mx-auto mb-4 object-cover border-4" style={{ borderColor: data.style.borderColor }} />}
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold font-slab">{data.personal.name}</h1>
                    <h2 className="text-lg">{data.personal.title}</h2>
                </div>
                <div className="mb-4">
                    <h3 className="text-lg font-bold font-slab mb-2 border-b-2" style={{ borderColor: data.style.borderColor }}>CONTACTO</h3>
                    <p className="text-sm break-words">{data.personal.phone}</p>
                    <p className="text-sm break-words">{data.personal.email}</p>
                    <p className="text-sm break-words">{data.personal.linkedin}</p>
                </div>
                 <div className="mb-4">
                    <h3 className="text-lg font-bold font-slab mb-2 border-b-2" style={{ borderColor: data.style.borderColor }}>HABILIDADES</h3>
                    <ul className="list-disc list-inside text-sm">
                        {data.skills.split(',').map(s => s.trim()).filter(s => s).map(skill => <li key={skill}>{skill}</li>)}
                    </ul>
                </div>
                <div className="mb-4">
                    <h3 className="text-lg font-bold font-slab mb-2 border-b-2" style={{ borderColor: data.style.borderColor }}>EDUCACIÓN</h3>
                     {data.education.map(edu => (
                        <div key={edu.id} className="mb-2 text-sm">
                            <h4 className="font-bold">{edu.degree}</h4>
                            <p>{edu.school}</p>
                            <p className="text-xs">{edu.date}</p>
                        </div>
                    ))}
                </div>
            </aside>
            <main className="w-2/3 p-8">
                 <Section title="Resumen Profesional" borderColor={data.style.borderColor}>
                    {parseAndStyleText(data.summary)}
                </Section>
                 <Section title="Experiencia" borderColor={data.style.borderColor}>
                    {data.experience.map(exp => (
                        <div key={exp.id} className="mb-4">
                            <h3 className="font-bold">{exp.title}</h3>
                            <p className="italic text-sm">{exp.company} | {exp.date}</p>
                            <div className="prose prose-sm max-w-none">{parseAndStyleText(exp.description)}</div>
                        </div>
                    ))}
                </Section>
                <Section title="Logros Clave" borderColor={data.style.borderColor}>
                    <div className="prose prose-sm max-w-none">{parseAndStyleText(data.achievements)}</div>
                </Section>
                <Section title="Fortalezas" borderColor={data.style.borderColor}>
                     <div className="prose prose-sm max-w-none">{parseAndStyleText(data.strengths)}</div>
                </Section>
            </main>
        </div>
    );
};

const CoverLetterPage: React.FC<ResumeTemplateProps> = ({ data }) => {
    return (
        <div className="p-10 font-serif" style={{color: data.style.textColor}}>
            <header className="text-center mb-10">
                <h1 className="text-3xl font-bold font-slab">{data.personal.name}</h1>
                <p>{data.personal.title}</p>
                <div className="flex justify-center gap-4 text-sm mt-2">
                    <span>{data.personal.phone}</span>
                    <span>|</span>
                    <span>{data.personal.email}</span>
                    <span>|</span>
                    <span className="break-all">{data.personal.linkedin}</span>
                </div>
            </header>
            <main className="text-left">
                {parseAndStyleText(data.coverLetter)}
            </main>
        </div>
    );
}

export const ResumeTemplate: React.FC<ResumeTemplateProps> = ({ data, isCoverLetter }) => {
  const pageStyle = {
    backgroundColor: data.style.sheetColor,
    color: data.style.textColor,
  };

  if (isCoverLetter) {
      return <div className="resume-page" style={pageStyle}><CoverLetterPage data={data} /></div>;
  }

  const LayoutComponent = {
    'banner': BannerLayout,
    'dual-column': DualColumnLayout,
    'minimalist': BannerLayout, // Defaulting to similar layouts for brevity
    'executive': DualColumnLayout,
    'creative': BannerLayout,
    'modern': DualColumnLayout,
    'technical': DualColumnLayout,
    'infographic': BannerLayout,
    'corporate': DualColumnLayout,
    'centered': BannerLayout,
    'academic': DualColumnLayout
  }[data.style.layout] || BannerLayout; // Fallback to BannerLayout
  
  return (
    <div id="cv-main-page" className="resume-page" style={pageStyle}>
        <LayoutComponent data={data} />
    </div>
  );
};
