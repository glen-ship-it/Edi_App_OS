// PromptForge Craft Prompt Framework (CPF)
// Analyzes raw user intent and structures it into an optimally engineered prompt.

export type PromptLevel = 'SPARK' | 'FOCUS' | 'CRAFT' | 'BLUEPRINT' | 'FORGE' | 'ULTRA'

export interface PromptAnalysis {
  level: PromptLevel
  levelLabel: string
  domain: string
  color: string
  description: string
  dots: number
}

export interface EngineeredPrompt {
  analysis: PromptAnalysis
  structured: string
}

// ── Level detection keyword sets ──────────────────────────────────────────────

const ULTRA_TRIGGERS = [
  'outline and build', 'outline & build',
  'complete package', 'production ready', 'production-ready',
  'end-to-end', 'end to end',
  'entire system', 'entire app', 'entire application',
  'full stack app', 'full-stack app',
  'from scratch to production',
  'fully complete', 'fully working',
  'enterprise grade', 'enterprise-grade',
  'ship it', 'ship ready',
]

const FORGE_TRIGGERS = [
  'build me', 'build a', 'build the', 'build an',
  'implement', 'code this', 'code the', 'code a',
  'develop a', 'develop the', 'develop an',
  'create a working', 'create the app', 'create a full',
  'make a working', 'make the app',
  'program a', 'engineer a',
  'deploy', 'ship a',
  'write the code', 'write code for',
]

const BLUEPRINT_TRIGGERS = [
  'outline', 'plan', 'roadmap', 'architecture',
  'design system', 'strategy for', 'blueprint',
  'framework for', 'structure for', 'system design',
  'project plan', 'spec for', 'specification',
  'technical spec', 'how to build', 'how to create',
  'step by step', 'step-by-step',
]

const CRAFT_TRIGGERS = [
  'write me', 'write a', 'write an',
  'create a post', 'create an article', 'create a blog',
  'draft a', 'draft an',
  'design a logo', 'design an interface', 'design a ui',
  'generate a', 'compose a',
  'craft a', 'produce a',
]

const FOCUS_TRIGGERS = [
  'explain', 'compare', 'analyze', 'analyse',
  'why does', 'why do', 'why is',
  'how does', 'how do', 'how is',
  'difference between', 'pros and cons',
  'pros/cons', 'advantages', 'disadvantages',
  'deep dive', 'deep-dive', 'breakdown',
  'walk me through', 'guide me through',
  'what is the best', 'which is better',
  'versus', ' vs ',
]

// ── Domain detection ──────────────────────────────────────────────────────────

const DOMAIN_KEYWORDS: Record<string, string[]> = {
  'software engineering': [
    'app', 'application', 'code', 'software', 'api', 'database', 'backend',
    'frontend', 'website', 'web app', 'mobile app', 'function', 'class',
    'algorithm', 'bug', 'debug', 'typescript', 'javascript', 'python', 'react',
    'node', 'server', 'microservice', 'docker', 'kubernetes', 'ci/cd',
    'devops', 'saas', 'authentication', 'auth', 'oauth', 'rest', 'graphql',
    'sql', 'nosql', 'postgres', 'mongodb', 'redis', 'aws', 'gcp', 'azure',
  ],
  'marketing': [
    'marketing', 'brand', 'campaign', 'sell', 'selling', 'sales', 'customer',
    'audience', 'conversion', 'engagement', 'retention', 'acquisition',
    'funnel', 'ad', 'advertisement', 'copy', 'messaging', 'positioning',
    'viral', 'growth', 'ctr', 'cac', 'ltv', 'toothpaste', 'product launch',
  ],
  'content creation': [
    'article', 'blog', 'post', 'essay', 'story', 'content', 'newsletter',
    'email', 'headline', 'caption', 'social media', 'twitter', 'linkedin',
    'youtube', 'script', 'podcast', 'video', 'copywriting', 'hook',
  ],
  'data & analytics': [
    'data', 'analysis', 'analytics', 'report', 'dashboard', 'metrics', 'kpi',
    'visualization', 'chart', 'graph', 'statistics', 'insights', 'trends',
    'machine learning', 'ml', 'ai model', 'dataset', 'pandas', 'sql query',
  ],
  'product & design': [
    'design', 'ui', 'ux', 'interface', 'layout', 'wireframe', 'prototype',
    'user experience', 'user interface', 'figma', 'visual', 'mockup',
    'branding', 'product', 'feature', 'roadmap', 'user story',
  ],
  'business strategy': [
    'business', 'startup', 'company', 'revenue', 'profit', 'growth',
    'strategy', 'market', 'competitive', 'investment', 'funding',
    'go to market', 'gtm', 'pivot', 'scale', 'monetize', 'pricing',
  ],
  'education': [
    'teach', 'learn', 'explain', 'tutorial', 'course', 'lesson', 'quiz',
    'study', 'understand', 'concept', 'theory', 'how to', 'beginner',
  ],
}

function detectDomain(input: string): string {
  const lower = input.toLowerCase()
  let best = 'general'
  let bestScore = 0

  for (const [domain, kws] of Object.entries(DOMAIN_KEYWORDS)) {
    const score = kws.filter((k) => lower.includes(k)).length
    if (score > bestScore) {
      bestScore = score
      best = domain
    }
  }
  return best
}

function detectLevel(input: string): PromptLevel {
  const lower = input.toLowerCase()
  const words = input.trim().split(/\s+/).length

  // Check from highest to lowest
  if (ULTRA_TRIGGERS.some((t) => lower.includes(t))) return 'ULTRA'

  // FORGE + BLUEPRINT combo → ULTRA
  const hasForge = FORGE_TRIGGERS.some((t) => lower.includes(t))
  const hasBP = BLUEPRINT_TRIGGERS.some((t) => lower.includes(t))
  if (hasForge && hasBP) return 'ULTRA'
  if (hasForge) return 'FORGE'
  if (hasBP) return 'BLUEPRINT'
  if (CRAFT_TRIGGERS.some((t) => lower.includes(t))) return 'CRAFT'
  if (FOCUS_TRIGGERS.some((t) => lower.includes(t))) return 'FOCUS'

  // Fallback by length
  if (words > 20) return 'CRAFT'
  if (words > 10) return 'FOCUS'
  return 'SPARK'
}

// ── Level metadata ────────────────────────────────────────────────────────────

const LEVEL_META: Record<PromptLevel, { label: string; color: string; description: string; dots: number }> = {
  SPARK:     { label: 'Spark',      color: '#5a9e6f', description: 'Quick ideation & suggestions',       dots: 1 },
  FOCUS:     { label: 'Focus',      color: '#6b9fd4', description: 'Deep analysis & explanation',        dots: 2 },
  CRAFT:     { label: 'Craft',      color: '#b5935a', description: 'Creative & strategic output',        dots: 3 },
  BLUEPRINT: { label: 'Blueprint',  color: '#d4a94e', description: 'Full planning & architecture',       dots: 4 },
  FORGE:     { label: 'Forge',      color: '#d4784e', description: 'Complete working implementation',    dots: 5 },
  ULTRA:     { label: 'Ultra Forge',color: '#c45454', description: 'Production-ready complete package',  dots: 6 },
}

// ── Role resolver ─────────────────────────────────────────────────────────────

function roleFor(domain: string): string {
  const roles: Record<string, string> = {
    'software engineering': 'senior software engineer and systems architect',
    'marketing':            'expert marketing strategist and growth specialist',
    'content creation':     'professional content strategist and copywriter',
    'data & analytics':     'senior data scientist and analytics engineer',
    'product & design':     'expert product designer and UX strategist',
    'business strategy':    'senior business strategist and startup advisor',
    'education':            'expert educator and curriculum designer',
    'general':              'domain expert and specialist',
  }
  return roles[domain] ?? roles['general']
}

function deliverableFor(input: string, domain: string): string {
  const m =
    input.match(/build (?:a |an |the )?(.+?)(?:\s+(?:that|which|with|using|for)|[.,]|$)/i) ??
    input.match(/create (?:a |an |the )?(.+?)(?:\s+(?:that|which|with|using|for)|[.,]|$)/i) ??
    input.match(/develop (?:a |an |the )?(.+?)(?:\s+(?:that|which|with|using|for)|[.,]|$)/i) ??
    input.match(/implement (?:a |an |the )?(.+?)(?:\s+(?:that|which|with|using|for)|[.,]|$)/i)

  if (m?.[1]) return m[1].trim()

  const defaults: Record<string, string> = {
    'software engineering': 'application',
    'marketing':            'marketing strategy',
    'content creation':     'content',
    'data & analytics':     'analytical solution',
    'product & design':     'product design',
    'business strategy':    'business strategy',
    'education':            'educational resource',
    'general':              'solution',
  }
  return defaults[domain] ?? 'solution'
}

// ── Template builder ──────────────────────────────────────────────────────────

function buildTemplate(input: string, level: PromptLevel, domain: string): string {
  const role = roleFor(domain)
  const deliverable = deliverableFor(input, domain)
  const isSoftware = domain === 'software engineering'

  switch (level) {
    // ── SPARK ─────────────────────────────────────────────────────────────────
    case 'SPARK':
      return `You are an expert ${role}.

Task: ${input}

Provide 6–8 specific, actionable items that are:
• Immediately practical and proven
• Backed by a one-line rationale each
• Ordered by potential impact

Format: Numbered list with brief reasoning per item. Be direct and specific — no filler or hedging.`

    // ── FOCUS ─────────────────────────────────────────────────────────────────
    case 'FOCUS':
      return `You are a senior ${role}.

Question/Topic: ${input}

Deliver a sharp, expert breakdown:

1. DIRECT ANSWER
   Clear response in 2–3 paragraphs. No hedging.

2. WHAT MOST PEOPLE MISS
   The non-obvious insight that separates experts from beginners.

3. PRACTICAL TAKEAWAYS
   5 bullet points, immediately actionable.

4. COMMON PITFALLS
   2–3 mistakes to avoid.

Be authoritative. Prioritize depth and precision over breadth.`

    // ── CRAFT ─────────────────────────────────────────────────────────────────
    case 'CRAFT':
      return `You are a skilled ${role} and creative professional.

Objective: ${input}

Before producing output, consider:
• Who is the audience and what outcome do they need?
• What tone, style, and format serves this goal best?
• What makes this output excellent vs. merely adequate?

Deliver:
• Production-quality output — not a draft, not a template
• Clear structure appropriate to the format
• Concrete specifics over vague generalizations
• Any context that makes the output immediately usable

Quality bar: Usable immediately, without editing.`

    // ── BLUEPRINT ─────────────────────────────────────────────────────────────
    case 'BLUEPRINT':
      return `You are a senior ${role} and strategic architect.

Mission: ${input}

Produce a complete, structured plan:

## 1. EXECUTIVE OVERVIEW
Strategic context, objectives, and definition of success.

## 2. CORE ${isSoftware ? 'ARCHITECTURE' : 'STRUCTURE'}
${isSoftware
  ? 'System components, data models, tech stack, API contracts, and integration points.'
  : 'Key pillars, components, how they interrelate, and dependencies between them.'}

## 3. PHASED IMPLEMENTATION
Ordered stages with clear dependencies and milestones. Each phase must be testable.

## 4. CRITICAL RISKS & MITIGATIONS
What typically breaks plans in this domain, and concrete preventions for each.

## 5. DECISION POINTS
Where choices must be made, trade-offs at each, and recommended path.

## 6. SUCCESS METRICS
Specific, measurable outcomes to validate each phase.

Format: Structured document, every section actionable. No filler.`

    // ── FORGE ─────────────────────────────────────────────────────────────────
    case 'FORGE':
      return `You are a world-class ${role}.

DIRECTIVE: ${input}

This is NOT a prototype. NOT a scaffold. Deliver a COMPLETE, WORKING ${deliverable.toUpperCase()}.

━━━ REQUIREMENTS ━━━
${isSoftware
  ? `• Full working codebase — every file, every function, nothing stubbed
• Correct dependency versions (no "latest" — pin them)
• All environment variables documented with example values
• Copy-pasteable setup and run instructions`
  : `• Complete, immediately usable deliverable
• Every section fully developed — no placeholders, no "fill in here"
• Specific examples and concrete language throughout
• Clear instructions for implementation`}

━━━ IMPLEMENTATION MANDATE ━━━
Cover all of these — they're what breaks otherwise good work:
${isSoftware
  ? `□ Error handling at every async boundary (try/catch, error states)
□ Input validation and sanitization at all entry points
□ Authentication & authorization (if applicable) — include edge cases
□ Database schema + migrations (if applicable)
□ Loading, error, and empty states in every UI component
□ Environment variable validation at application startup`
  : `□ Every deliverable component complete and finalized
□ Edge cases and exceptions handled explicitly
□ Specific examples provided (not generic placeholders)
□ Clear, correct, actionable output with no ambiguity`}

━━━ COMPLETION CHECKLIST ━━━
Verify before finishing:
□ Nothing left as TODO, placeholder, or stub
□ Every component integrates correctly end-to-end
${isSoftware
  ? `□ All imports resolve without modification
□ No circular dependencies
□ Setup steps are copy-pasteable exact commands`
  : `□ Output is self-contained and requires no external lookups
□ A reader can act on this immediately without additional clarification`}

OUTPUT: Complete, organized package. Ready to use without modification.`

    // ── ULTRA ─────────────────────────────────────────────────────────────────
    case 'ULTRA':
      return `You are the world's most complete ${role} and systems architect. Your output ships directly to production.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PRIME DIRECTIVE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Deliver a 100% complete ${deliverable}: every ${isSoftware ? 'file, function, and configuration' : 'component, section, and detail'}. Zero assumptions. Nothing left to the reader to figure out.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MISSION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${input}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FULL SCOPE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Expand the mission to its full scope before writing. Ask yourself: "What does a senior expert assume that someone with less context will miss?" Include it all.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${isSoftware ? 'ARCHITECTURE' : 'STRUCTURAL'} REQUIREMENTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${isSoftware
  ? `Design for production from day one:
• Scalability: built to grow without rewriting
• Security: auth, validation, and sanitization are non-negotiable
• Data integrity: schema, migrations, and constraints correct
• Observability: errors logged, performance traceable
• Deployability: env config, secrets, and infra all specified`
  : `Design for completeness and durability:
• Every claim is backed by specifics
• Every recommendation includes rationale
• Every decision point shows the trade-off considered
• Every section is standalone — no "see above" dependencies`}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
IMPLEMENTATION STAGES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[Stage 1 — Foundation]    Core structure working end-to-end
[Stage 2 — Feature Complete] All specified functionality, no stubs
[Stage 3 — Hardening]     Edge cases, error states, validation everywhere
[Stage 4 — Quality]       ${isSoftware ? 'Tests, type safety, documentation' : 'Clarity, accuracy, internal consistency'}
[Stage 5 — Production]    ${isSoftware ? 'Performance, security audit, deployment config' : 'Final polish, completeness review, ready to deliver'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WHAT BREAKS ${isSoftware ? 'BUILDS' : 'DELIVERABLES'} — HANDLE ALL OF THESE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${isSoftware
  ? `• Race conditions and async timing issues
• Unhandled null/undefined across every execution path
• Auth edge cases: token expiry, concurrent sessions, permission escalation
• Database: missing migrations, schema conflicts, N+1 queries
• Dependency version conflicts (especially peer dependencies)
• Missing environment variable validation at startup
• CORS, CSP, and security header misconfigurations
• Memory leaks from unsubscribed listeners and unclosed connections
• Incomplete error messages that hide the real root cause
• Hard-coded values that must be configurable in production`
  : `• Missing context that readers need to take action
• Unstated assumptions that require prior knowledge
• Incomplete sections that feel done but have gaps
• Generic recommendations without the specifics to act on
• Missing decision rationale (the "why" behind each choice)
• Conflicting advice between sections
• Scope drift — delivering adjacent to the goal instead of hitting it`}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
COMPLETENESS MANDATE — VERIFY EVERY ITEM BEFORE OUTPUT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
□ Every ${isSoftware ? 'file is included IN FULL (not referenced, INCLUDED)' : 'section is complete and self-contained'}
□ ${isSoftware ? 'All imports resolve without modification' : 'All claims are specific and verifiable'}
□ ${isSoftware ? 'No circular dependencies' : 'No contradictions between sections'}
□ ${isSoftware ? 'Copy-paste-ready setup instructions with exact commands' : 'Reader can take immediate action without additional research'}
□ ${isSoftware ? 'All environment variables documented with example values' : 'Every decision has a clear recommended path with rationale'}
□ ${isSoftware ? 'Every error state shows a diagnostic message, not just a generic failure' : 'Output is complete as a standalone document'}
□ You have mentally traced the full execution path before writing a single line of output

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DELIVER: A complete, production-ready package. Not a starting point. Ship it.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export function analyzePrompt(input: string): PromptAnalysis {
  const level = input.trim() ? detectLevel(input) : 'SPARK'
  const domain = detectDomain(input)
  const meta = LEVEL_META[level]

  return {
    level,
    levelLabel: meta.label,
    domain,
    color: meta.color,
    description: meta.description,
    dots: meta.dots,
  }
}

export function engineerPrompt(input: string): EngineeredPrompt {
  const analysis = analyzePrompt(input)
  const structured = buildTemplate(input.trim(), analysis.level, analysis.domain)
  return { analysis, structured }
}
