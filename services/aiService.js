require('dotenv').config();

// Smart skill extractor - works without OpenAI key
function extractSkillsFromText(text) {
  const skillKeywords = [
    'Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C', 'Go', 'Rust', 'PHP', 'Swift',
    'React', 'Node.js', 'Nodejs', 'Express', 'FastAPI', 'Django', 'Flask', 'Spring',
    'HTML', 'CSS', 'MongoDB', 'PostgreSQL', 'MySQL', 'SQL', 'Redis', 'Firebase',
    'Docker', 'Kubernetes', 'AWS', 'Azure', 'Git', 'GitHub', 'Linux',
    'NumPy', 'Pandas', 'Matplotlib', 'Scikit-Learn', 'TensorFlow', 'Tableau',
    'Jupyter', 'Google Collab', 'Visual Studio', 'Excel',
    'Machine Learning', 'Deep Learning', 'Data Science', 'Artificial Intelligence',
    'REST APIs', 'GraphQL', 'Microservices', 'Agile',
    'Communication', 'Teamwork', 'Leadership', 'Time Management', 'Adaptability'
  ];

  const found = [];
  const textLower = text.toLowerCase();
  skillKeywords.forEach(skill => {
    if (textLower.includes(skill.toLowerCase())) {
      found.push(skill);
    }
  });
  return found.length > 0 ? found : ['JavaScript', 'Python', 'Git'];
}

function matchSkills(resumeText, jdText) {
  const resumeSkills = extractSkillsFromText(resumeText);
  const jdSkills = extractSkillsFromText(jdText);

  const matched = jdSkills.filter(s =>
    resumeText.toLowerCase().includes(s.toLowerCase())
  );
  const gaps = jdSkills.filter(s =>
    !resumeText.toLowerCase().includes(s.toLowerCase())
  );

  const total = jdSkills.length || 1;
  const score = Math.round((matched.length / total) * 100);
  const finalScore = Math.min(95, Math.max(15, score));

  return {
    matchScore: finalScore,
    skillGaps: gaps.slice(0, 6)
  };
}

async function matchJD(resumeText, jdText) {
  // Try OpenAI first, fall back to local matching
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.startsWith('sk-')) {
    try {
      const OpenAI = require('openai');
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const gapResponse = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: `Resume:\n${resumeText.slice(0, 2000)}\n\nJob Description:\n${jdText.slice(0, 2000)}\n\nList top 5 missing skills from JD not in resume. Return ONLY a JSON array like: ["Docker","AWS"]. Nothing else.`
        }]
      });

      let skillGaps = [];
      try {
        skillGaps = JSON.parse(gapResponse.choices[0].message.content);
      } catch {
        skillGaps = matchSkills(resumeText, jdText).skillGaps;
      }

      const localResult = matchSkills(resumeText, jdText);
      return { matchScore: localResult.matchScore, skillGaps };
    } catch (err) {
      console.log('OpenAI failed, using local matching:', err.message);
    }
  }

  // Local matching (no OpenAI needed)
  return matchSkills(resumeText, jdText);
}

async function extractSkills(resumeText) {
  // Try OpenAI first, fall back to local
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.startsWith('sk-')) {
    try {
      const OpenAI = require('openai');
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: `Extract all technical and soft skills from this resume. Return ONLY a JSON array like: ["Python","React"]. Resume:\n${resumeText.slice(0, 2000)}`
        }]
      });

      try {
        return JSON.parse(response.choices[0].message.content);
      } catch {
        return extractSkillsFromText(resumeText);
      }
    } catch (err) {
      console.log('OpenAI failed, using local extraction:', err.message);
    }
  }

  return extractSkillsFromText(resumeText);
}

module.exports = { matchJD, extractSkills };