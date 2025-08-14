import { SYSTEM_CORE, PERSONA_DEFINITIONS, DEPTH_RUBRICS } from '../../prompts/schema.js';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  detectedAnchors: string[];
  detectedKeyphrases: string[];
  revisionPrompt?: string;
}

export function validateAnswer(
  response: string,
  philosopher: string,
  depthTier: string = 'Practitioner'
): ValidationResult {
  const persona = PERSONA_DEFINITIONS[philosopher];
  const rubric = DEPTH_RUBRICS[depthTier];
  const errors: string[] = [];
  const detectedAnchors: string[] = [];
  const detectedKeyphrases: string[] = [];

  if (!persona || !rubric) {
    return {
      isValid: false,
      errors: [`Unknown philosopher or depth tier: ${philosopher}, ${depthTier}`],
      detectedAnchors,
      detectedKeyphrases
    };
  }

  // Check for banned phrases
  const bannedFound = SYSTEM_CORE.guardrails.bannedPhrases.filter(phrase => 
    response.toLowerCase().includes(phrase.toLowerCase())
  );
  
  if (bannedFound.length > 0) {
    errors.push(`Contains banned phrases: ${bannedFound.join(', ')}`);
  }

  // Check for doctrine anchors
  persona.doctrineAnchors.forEach(anchor => {
    if (response.toLowerCase().includes(anchor.toLowerCase())) {
      detectedAnchors.push(anchor);
    }
  });

  if (detectedAnchors.length < rubric.requirements.doctrineAnchors) {
    errors.push(`Insufficient doctrine anchors: found ${detectedAnchors.length}, required ${rubric.requirements.doctrineAnchors}`);
  }

  // Check for keyphrases
  persona.keyphrases.forEach(phrase => {
    if (response.toLowerCase().includes(phrase.toLowerCase())) {
      detectedKeyphrases.push(phrase);
    }
  });

  // Check for named works/sources
  const namedSourcesFound = persona.canonicalSources.filter(source =>
    response.toLowerCase().includes(source.toLowerCase())
  ).length;

  if (namedSourcesFound < rubric.requirements.namedWorks) {
    errors.push(`Insufficient named sources: found ${namedSourcesFound}, required ${rubric.requirements.namedWorks}`);
  }

  // Check response length (minimum depth)
  if (response.trim().length < 100) {
    errors.push('Response too brief for philosophical depth');
  }

  const isValid = errors.length === 0;

  // Generate revision prompt if needed
  let revisionPrompt: string | undefined;
  if (!isValid) {
    revisionPrompt = `REVISION REQUIRED - Your previous response failed validation:

ERRORS: ${errors.join('; ')}

RUBRIC REMINDER for ${rubric.tier} tier:
- Include ${rubric.requirements.doctrineAnchors} doctrine anchors from: ${persona.doctrineAnchors.join(', ')}
- Reference ${rubric.requirements.namedWorks} named works from: ${persona.canonicalSources.join(', ')}
- Use keyphrases: ${persona.keyphrases.join(', ')}
- Avoid banned phrases: ${SYSTEM_CORE.guardrails.bannedPhrases.join(', ')}

Revise your response to meet these requirements while maintaining authentic character voice.`;
  }

  return {
    isValid,
    errors,
    detectedAnchors,
    detectedKeyphrases,
    revisionPrompt
  };
}

export function generateMemorySummary(
  messages: Array<{ role: string; content: string }>,
  philosopher: string,
  maxTokens: number = 800
): string {
  const persona = PERSONA_DEFINITIONS[philosopher];
  
  if (messages.length <= 2) {
    return "Beginning of conversation.";
  }

  // Take last few exchanges and summarize from persona perspective
  const recentMessages = messages.slice(-6); // Last 3 exchanges
  
  let summary = `Previous conversation context for ${persona.philosopher}:\n\n`;
  
  recentMessages.forEach((msg, idx) => {
    if (msg.role === 'user') {
      summary += `Human asked about: ${msg.content.substring(0, 100)}...\n`;
    } else {
      // Extract key concepts from assistant response
      const concepts = persona.doctrineAnchors.filter(anchor => 
        msg.content.toLowerCase().includes(anchor.toLowerCase())
      );
      if (concepts.length > 0) {
        summary += `${persona.philosopher} discussed: ${concepts.join(', ')}\n`;
      }
    }
  });

  // Truncate if too long
  if (summary.length > maxTokens * 4) { // Rough token estimate
    summary = summary.substring(0, maxTokens * 4) + "...";
  }

  return summary;
}