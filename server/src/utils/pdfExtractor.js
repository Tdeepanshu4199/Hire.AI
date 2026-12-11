import { PDFParse } from 'pdf-parse';
import { AppError } from './AppError.js';

const KNOWN_SKILLS_DICTIONARY = [
  'JavaScript', 'TypeScript', 'React', 'React.js', 'Next.js', 'Node.js', 'Express',
  'Express.js', 'MongoDB', 'Mongoose', 'PostgreSQL', 'MySQL', 'Redis', 'HTML', 'CSS',
  'Tailwind CSS', 'Python', 'Django', 'Flask', 'Java', 'Spring Boot', 'C++', 'Go',
  'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Git', 'GitHub', 'REST API',
  'GraphQL', 'JWT', 'OAuth', 'Jest', 'Vitest', 'Playwright', 'CI/CD', 'Linux',
  'SQL', 'NoSQL', 'Vite', 'Redux', 'WebSockets', 'Microservices', 'Agile',
];

export async function extractTextFromPdfBuffer(buffer) {
  let parsed;
  const parser = new PDFParse({ data: buffer });
  try {
    parsed = await parser.getText();
  } catch (err) {
    throw new AppError(
      'Unable to parse PDF file. Ensure it is a valid, unencrypted PDF document.',
      422,
      'PDF_PARSE_FAILED'
    );
  } finally {
    await parser.destroy().catch(() => {});
  }

  const normalized = (parsed?.text || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (normalized.length < 30) {
    throw new AppError(
      'Could not extract readable text from this PDF. Image-only scanned PDFs are not supported.',
      422,
      'EMPTY_PDF_TEXT'
    );
  }

  return normalized;
}

/**
 * Deterministic baseline extraction used when Gemini API key is not configured yet
 * or as fast pre-processing metadata. Never fabricates AI scores.
 */
export function extractDeterministicResumeBasics(rawText) {
  const lower = rawText.toLowerCase();
  const detectedSkills = [];

  for (const skill of KNOWN_SKILLS_DICTIONARY) {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lower)) {
      detectedSkills.push(skill);
    }
  }

  const lines = rawText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const summary = lines.slice(0, 4).join(' ').slice(0, 400);

  const extractSectionBullets = (headerKeywords) => {
    const idx = lines.findIndex((line) =>
      headerKeywords.some((kw) => line.toLowerCase() === kw || line.toLowerCase().startsWith(`${kw}:`))
    );
    if (idx === -1) return [];
    const collected = [];
    for (let i = idx + 1; i < Math.min(idx + 8, lines.length); i += 1) {
      const candidateLine = lines[i];
      if (/^(skills|education|experience|projects|certifications|summary)$/i.test(candidateLine)) {
        break;
      }
      collected.push(candidateLine);
    }
    return collected;
  };

  const eduLines = extractSectionBullets(['education', 'academic']);
  const expLines = extractSectionBullets(['experience', 'work experience', 'employment']);
  const projLines = extractSectionBullets(['projects', 'personal projects']);

  return {
    summary,
    skills: detectedSkills,
    experience: expLines.length
      ? [{ company: 'Extracted Section', role: 'See Highlights', duration: '', highlights: expLines }]
      : [],
    education: eduLines.map((line) => ({ institution: line, degree: '', year: '' })),
    projects: projLines.map((line) => ({ name: line.slice(0, 80), description: line, techStack: [] })),
    certifications: [],
  };
}
