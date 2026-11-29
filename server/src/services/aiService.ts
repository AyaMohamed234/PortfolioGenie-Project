import axios from 'axios';
import { config } from '../config/env.js';
import { GitHubAnalysisResult, AnalyzedProject } from '../types/github.js';

export interface GeneratedContent {
  headline: string;
  shortBio: string;
  detailedBio: string;
  targetRole: string;
  skills: {
    core: string[];
    tools: string[];
    learning: string[];
  };
  enhancedProjects: Array<{
    title: string;
    description: string;
    keyFeatures: string[];
    technologies: string[];
    githubUrl: string;
    liveUrl?: string;
    featured: boolean;
  }>;
}

export class AIService {
  public async generatePortfolioContent(analysis: GitHubAnalysisResult): Promise<GeneratedContent> {
    if (config.geminiApiKey) {
      try {
        return await this.generateWithGemini(analysis);
      } catch (err: any) {
        console.warn('Gemini API call failed, falling back to rule-based generator:', err.message);
      }
    }

    return this.generateHeuristicContent(analysis);
  }

  private async generateWithGemini(analysis: GitHubAnalysisResult): Promise<GeneratedContent> {
    const prompt = `
You are an expert tech recruiter and portfolio builder for junior developers.
Based on the following GitHub analysis, generate high-impact portfolio content optimized for ATS and tech recruiters.

GitHub Analysis:
Name: ${analysis.profile.fullName}
Role: ${analysis.stats.detectedRole}
Top Languages: ${analysis.stats.topLanguages.map((l) => `${l.language} (${l.percentage}%)`).join(', ')}
Key Projects:
${analysis.recommendedProjects.map((p) => `- ${p.displayName}: ${p.description} (Tech: ${p.techStack.join(', ')})`).join('\n')}

Output valid JSON only with this structure:
{
  "headline": "A concise impactful title (e.g. Junior Full-Stack Developer | Building Scalable Web Apps)",
  "shortBio": "2-3 sentences introducing the developer, their drive, and core stack",
  "detailedBio": "A 1-2 paragraph professional narrative highlighting problem-solving, learning agility, and passion",
  "targetRole": "${analysis.stats.detectedRole}",
  "skills": {
    "core": ["3-6 primary languages/frameworks"],
    "tools": ["3-5 development tools/platforms like Git, Docker, Postman, Vite"],
    "learning": ["2-3 currently learning technologies"]
  },
  "enhancedProjects": [
    {
      "title": "Project Name",
      "description": "Engaging 1-2 sentence overview",
      "keyFeatures": ["Action-oriented bullet 1 with impact", "Action-oriented bullet 2 with tech details"],
      "technologies": ["Tech1", "Tech2"],
      "githubUrl": "url",
      "liveUrl": "url or null",
      "featured": true/false
    }
  ]
}
`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${config.geminiApiKey}`;
    const response = await axios.post(
      url,
      {
        contents: [{ parts: [{ text: prompt }] }],
      },
      { timeout: 15000 }
    );

    const candidate = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidate) throw new Error('No response from Gemini API');

    const cleanJson = candidate.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson);
  }

  public generateHeuristicContent(analysis: GitHubAnalysisResult): GeneratedContent {
    const role = analysis.stats.detectedRole;
    const topLangs = analysis.stats.topLanguages.map((l) => l.language);
    const primaryLang = topLangs[0] || 'Modern Technologies';

    const headline = `Passionate ${role} | Specializing in ${topLangs.slice(0, 3).join(', ')}`;
    const shortBio = `Aspiring ${role} with hands-on experience building full-cycle projects using ${primaryLang}. Dedicated to writing clean code, collaborating effectively, and delivering delightful user experiences.`;
    const detailedBio = `I am a junior software engineer driven by curiosity and a genuine passion for modern web technologies. Through continuous hands-on development on GitHub, I have built and deployed projects that focus on user experience, responsive design, and maintainable architecture. I thrive in agile environments, eagerly absorb feedback, and look forward to contributing high-quality code to a collaborative team.`;

    // Categorize skills
    const coreSkills = Array.from(new Set([
      ...topLangs,
      role.includes('Frontend') ? 'HTML5/CSS3' : '',
      role.includes('Frontend') ? 'Responsive Design' : '',
      role.includes('Backend') ? 'RESTful APIs' : '',
      role.includes('Backend') ? 'Database Design' : '',
    ])).filter(Boolean).slice(0, 8);

    const tools = ['Git', 'GitHub', 'VS Code', 'npm / pnpm', 'Postman', 'Vite'];
    const learning = ['Cloud Architecture (AWS / GCP)', 'CI/CD Pipelines', 'System Design'];

    const enhancedProjects = analysis.recommendedProjects.map((p, idx) => {
      const isFeatured = idx < 3;
      return {
        title: p.displayName,
        description: p.description,
        keyFeatures: [
          `Architected with ${p.primaryLanguage} ensuring modular, reusable components and clean logic.`,
          p.liveUrl ? `Configured live deployment with optimized asset delivery and performance.` : `Implemented robust state management and error handling across application flows.`,
          `Employed Git workflow and modern best practices for clean and readable code.`,
        ],
        technologies: p.techStack.length > 0 ? p.techStack : [p.primaryLanguage],
        githubUrl: p.githubUrl,
        liveUrl: p.liveUrl,
        featured: isFeatured,
      };
    });

    return {
      headline,
      shortBio,
      detailedBio,
      targetRole: role,
      skills: {
        core: coreSkills,
        tools,
        learning,
      },
      enhancedProjects,
    };
  }
}

export const aiService = new AIService();
