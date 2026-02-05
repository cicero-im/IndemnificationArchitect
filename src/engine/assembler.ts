/**
 * Clause Assembly Engine
 *
 * Assembles indemnification clause text from component positions.
 * Handles template resolution, section numbering, and produces
 * both structured and raw text output.
 */

import type {
  Component,
  ComponentState,
  AssembledClause,
  ClauseTemplate,
  ClauseSectionTemplate,
  ClauseSubsectionTemplate,
} from '../types';

/**
 * Gets the clause fragment for a component at its current position.
 */
export function getClauseFragment(
  componentId: string,
  states: Record<string, ComponentState>,
  components: Component[]
): string {
  const component = components.find(c => c.id === componentId);
  const state = states[componentId];

  if (!component || !state || !state.enabled) {
    return '';
  }

  const position = component.positions[state.position];
  return position?.clauseFragment || '';
}

/**
 * Resolves a template string by replacing {{componentId}} placeholders
 * with the actual clause fragments.
 */
export function resolveTemplate(
  template: string,
  states: Record<string, ComponentState>,
  components: Component[]
): string {
  // Find all {{componentId}} placeholders
  const placeholderRegex = /\{\{([^}]+)\}\}/g;

  return template.replace(placeholderRegex, (match, componentId) => {
    const fragment = getClauseFragment(componentId.trim(), states, components);
    return fragment || match; // Keep placeholder if no fragment
  });
}

/**
 * Checks if a section should be included based on required components.
 * A section is included if at least one of its required components is enabled.
 */
export function shouldIncludeSection(
  section: ClauseSectionTemplate,
  states: Record<string, ComponentState>
): boolean {
  // If no required components specified, always include
  if (section.requiredComponents.length === 0) {
    return true;
  }

  // Include if at least one required component is enabled
  return section.requiredComponents.some(
    compId => states[compId]?.enabled
  );
}

/**
 * Checks if a subsection has any content (non-empty resolved text).
 */
export function subsectionHasContent(
  subsection: ClauseSubsectionTemplate,
  states: Record<string, ComponentState>,
  components: Component[]
): boolean {
  // If no source components, it's static content - always include
  if (subsection.sourceComponents.length === 0) {
    return true;
  }

  // Check if any source component is enabled
  const hasEnabledSource = subsection.sourceComponents.some(
    compId => states[compId]?.enabled
  );

  if (!hasEnabledSource) {
    return false;
  }

  // Resolve and check for actual content
  const resolved = resolveTemplate(subsection.template, states, components);
  const stripped = resolved.replace(/\{\{[^}]+\}\}/g, '').trim();

  return stripped.length > 0;
}

/**
 * Assembles the complete clause from templates and component states.
 */
export function assembleClause(
  states: Record<string, ComponentState>,
  components: Component[],
  templates: ClauseTemplate
): AssembledClause {
  const assembledSections: AssembledClause['sections'] = [];
  const usedDefinedTerms = new Set<string>();
  let sectionNumber = 1;

  for (const sectionTemplate of templates.sections) {
    if (!shouldIncludeSection(sectionTemplate, states)) {
      continue;
    }

    const assembledSubsections: AssembledClause['sections'][0]['subsections'] = [];
    let subsectionLetter = 'a';

    for (const subsectionTemplate of sectionTemplate.subsections) {
      if (!subsectionHasContent(subsectionTemplate, states, components)) {
        continue;
      }

      const text = resolveTemplate(subsectionTemplate.template, states, components);

      // Track defined terms used
      for (const term of Object.keys(templates.definedTerms)) {
        if (text.includes(term)) {
          usedDefinedTerms.add(term);
        }
      }

      assembledSubsections.push({
        id: subsectionTemplate.id,
        title: subsectionTemplate.title,
        text: text.trim(),
        sourceComponents: subsectionTemplate.sourceComponents.filter(
          compId => states[compId]?.enabled
        ),
      });

      subsectionLetter = String.fromCharCode(subsectionLetter.charCodeAt(0) + 1);
    }

    if (assembledSubsections.length > 0) {
      assembledSections.push({
        id: sectionTemplate.id,
        title: sectionTemplate.title,
        sectionNumber: `${sectionNumber}`,
        subsections: assembledSubsections,
      });
      sectionNumber++;
    }
  }

  // Build defined terms list
  const definedTermsList = Array.from(usedDefinedTerms).map(term => ({
    term,
    definition: templates.definedTerms[term],
  }));

  // Build raw text
  const rawText = buildRawText(assembledSections);

  // Build metadata
  const positions: Record<string, { enabled: boolean; position: number }> = {};
  for (const [id, state] of Object.entries(states)) {
    positions[id] = {
      enabled: state.enabled,
      position: state.position,
    };
  }

  return {
    sections: assembledSections,
    definedTerms: definedTermsList,
    rawText,
    metadata: {
      positions,
      timestamp: new Date().toISOString(),
    },
  };
}

/**
 * Builds raw text output from assembled sections.
 */
function buildRawText(
  sections: AssembledClause['sections']
): string {
  const lines: string[] = [];

  lines.push('SECTION X. INDEMNIFICATION');
  lines.push('');

  for (const section of sections) {
    lines.push(`${section.sectionNumber}. ${section.title}`);
    lines.push('');

    for (let i = 0; i < section.subsections.length; i++) {
      const sub = section.subsections[i];
      const subNumber = `${section.sectionNumber}.${i + 1}`;

      if (sub.title && sub.title !== section.title) {
        lines.push(`${subNumber} ${sub.title}.`);
      }

      lines.push(sub.text);
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}

/**
 * Generates a hash of the current configuration for caching purposes.
 * Used to cache LLM-smoothed clauses.
 */
export function generateConfigHash(
  states: Record<string, ComponentState>
): string {
  // Sort component IDs for deterministic ordering
  const sortedIds = Object.keys(states).sort();

  const parts: string[] = [];
  for (const id of sortedIds) {
    const state = states[id];
    if (state.enabled) {
      parts.push(`${id}:${state.position}`);
    }
  }

  // Simple hash for now - could use a proper hash function if needed
  return parts.join('|');
}

/**
 * Extracts just the clause text segments that correspond to a specific component.
 * Useful for highlighting in the UI.
 */
export function getComponentClauseSegments(
  componentId: string,
  assembledClause: AssembledClause
): { sectionId: string; text: string }[] {
  const segments: { sectionId: string; text: string }[] = [];

  for (const section of assembledClause.sections) {
    for (const subsection of section.subsections) {
      if (subsection.sourceComponents.includes(componentId)) {
        segments.push({
          sectionId: subsection.id,
          text: subsection.text,
        });
      }
    }
  }

  return segments;
}

/**
 * Validates that an assembled clause contains expected content.
 * Used to verify LLM-smoothed output hasn't changed substance.
 */
export function validateSmoothedClause(
  originalAssembly: AssembledClause,
  smoothedText: string,
  components: Component[]
): { valid: boolean; warnings: string[] } {
  const warnings: string[] = [];

  // Check that key phrases from original fragments appear in smoothed text
  for (const section of originalAssembly.sections) {
    for (const subsection of section.subsections) {
      // Extract key phrases (words longer than 5 chars)
      const keyPhrases = subsection.text
        .split(/\s+/)
        .filter(word => word.length > 5)
        .slice(0, 10);

      const missingPhrases = keyPhrases.filter(
        phrase => !smoothedText.toLowerCase().includes(phrase.toLowerCase())
      );

      if (missingPhrases.length > keyPhrases.length / 2) {
        warnings.push(
          `Section "${subsection.title}" may have been significantly altered`
        );
      }
    }
  }

  return {
    valid: warnings.length === 0,
    warnings,
  };
}
