/**
 * Data Validation Script
 *
 * Run with: npx tsx src/scripts/validateData.ts
 *
 * Validates all JSON data files for completeness, consistency,
 * and cross-reference integrity. Must pass with zero errors
 * before any Phase 2+ work begins.
 */

import * as fs from 'fs';
import * as path from 'path';

// Types imported from the project
import type {
  Component,
  Interaction,
  ClauseTemplate,
  Position,
} from '../types/index';

const DATA_DIR = path.join(__dirname, '..', 'data');

let errors: string[] = [];
let warnings: string[] = [];

function error(msg: string) {
  errors.push(`❌ ERROR: ${msg}`);
}

function warn(msg: string) {
  warnings.push(`⚠️  WARNING: ${msg}`);
}

function info(msg: string) {
  console.log(`ℹ️  ${msg}`);
}

// ============================================================================
// Load data files
// ============================================================================

function loadJSON<T>(filename: string): T | null {
  const filepath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filepath)) {
    error(`Missing data file: ${filename}`);
    return null;
  }
  try {
    const raw = fs.readFileSync(filepath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch (e) {
    error(`Invalid JSON in ${filename}: ${(e as Error).message}`);
    return null;
  }
}

// ============================================================================
// Validation functions
// ============================================================================

function validateComponents(components: Component[]): void {
  info(`Validating ${components.length} components...`);

  // Check count
  const primaryCount = components.filter(c => c.parentId === null).length;
  const ipSubCount = components.filter(c => c.parentId === 'ip').length;
  info(`  Primary components: ${primaryCount}, IP sub-components: ${ipSubCount}`);

  if (primaryCount + ipSubCount !== components.length) {
    error(`Components with unexpected parentId found`);
  }

  // Check weights sum to 1.00
  const totalWeight = components.reduce((sum, c) => sum + c.weight, 0);
  if (Math.abs(totalWeight - 1.0) > 0.001) {
    error(`Component weights sum to ${totalWeight.toFixed(4)}, expected 1.0000`);
  } else {
    info(`  Weights sum: ${totalWeight.toFixed(4)} ✓`);
  }

  // Check each component
  const componentIds = new Set<string>();
  for (const comp of components) {
    // Unique ID
    if (componentIds.has(comp.id)) {
      error(`Duplicate component ID: ${comp.id}`);
    }
    componentIds.add(comp.id);

    // Required fields
    if (!comp.name) error(`Component ${comp.id}: missing name`);
    if (!comp.description) error(`Component ${comp.id}: missing description`);
    if (comp.weight <= 0) error(`Component ${comp.id}: weight must be > 0`);
    if (comp.positions.length < 2) {
      error(`Component ${comp.id}: must have at least 2 positions`);
    }

    // Default position in range
    if (comp.defaultPosition < 0 || comp.defaultPosition >= comp.positions.length) {
      error(`Component ${comp.id}: defaultPosition ${comp.defaultPosition} out of range [0, ${comp.positions.length - 1}]`);
    }

    // Validate each position
    for (let i = 0; i < comp.positions.length; i++) {
      const pos = comp.positions[i];

      if (pos.index !== i) {
        error(`Component ${comp.id}, position ${i}: index is ${pos.index}, expected ${i}`);
      }
      if (!pos.label) error(`Component ${comp.id}, position ${i}: missing label`);
      if (!pos.shortLabel) error(`Component ${comp.id}, position ${i}: missing shortLabel`);
      if (pos.shortLabel.length > 40) {
        warn(`Component ${comp.id}, position ${i}: shortLabel exceeds 40 chars (${pos.shortLabel.length})`);
      }
      if (!pos.clauseFragment) {
        error(`Component ${comp.id}, position ${i}: missing clauseFragment`);
      }
      if (!pos.partyAImpact) {
        error(`Component ${comp.id}, position ${i}: missing partyAImpact`);
      }
      if (!pos.partyBImpact) {
        error(`Component ${comp.id}, position ${i}: missing partyBImpact`);
      }
      if (!['green', 'yellow', 'red'].includes(pos.escapeHatchRisk)) {
        error(`Component ${comp.id}, position ${i}: invalid escapeHatchRisk "${pos.escapeHatchRisk}"`);
      }
    }
  }

  return;
}

function validateInteractions(
  interactions: Interaction[],
  componentIds: Set<string>
): void {
  info(`Validating ${interactions.length} interactions...`);

  const interactionIds = new Set<string>();

  for (const inter of interactions) {
    // Unique ID
    if (interactionIds.has(inter.id)) {
      error(`Duplicate interaction ID: ${inter.id}`);
    }
    interactionIds.add(inter.id);

    // Required fields
    if (!inter.title) error(`Interaction ${inter.id}: missing title`);
    if (!inter.explanation) error(`Interaction ${inter.id}: missing explanation`);
    if (!inter.recommendation) error(`Interaction ${inter.id}: missing recommendation`);
    if (!['green', 'yellow', 'red'].includes(inter.severity)) {
      error(`Interaction ${inter.id}: invalid severity "${inter.severity}"`);
    }

    // Component references
    for (const compId of inter.componentIds) {
      if (!componentIds.has(compId)) {
        error(`Interaction ${inter.id}: references unknown component "${compId}"`);
      }
    }

    // Trigger conditions
    if (!inter.triggerCondition) {
      error(`Interaction ${inter.id}: missing triggerCondition`);
    } else {
      if (!['AND', 'OR'].includes(inter.triggerCondition.type)) {
        error(`Interaction ${inter.id}: invalid trigger type "${inter.triggerCondition.type}"`);
      }
      for (const cond of inter.triggerCondition.conditions) {
        if (!componentIds.has(cond.componentId)) {
          error(`Interaction ${inter.id}: trigger references unknown component "${cond.componentId}"`);
        }
        if (!['<=', '>=', '==', '!='].includes(cond.operator)) {
          error(`Interaction ${inter.id}: invalid operator "${cond.operator}"`);
        }
      }
    }
  }
}

function validateInteractionCrossRefs(
  components: Component[],
  interactions: Interaction[]
): void {
  info('Validating interaction cross-references in positions...');

  const interactionIds = new Set(interactions.map(i => i.id));

  for (const comp of components) {
    for (const pos of comp.positions) {
      for (const intId of pos.interactionIds) {
        if (!interactionIds.has(intId)) {
          error(`Component ${comp.id}, position ${pos.index}: references unknown interaction "${intId}"`);
        }
      }
    }
  }
}

function validateClauseTemplates(
  templates: ClauseTemplate | null,
  componentIds: Set<string>
): void {
  if (!templates) return;

  info('Validating clause templates...');

  for (const section of templates.sections) {
    // Required components reference valid IDs
    for (const compId of section.requiredComponents) {
      if (!componentIds.has(compId)) {
        error(`Clause template section "${section.id}": references unknown component "${compId}"`);
      }
    }

    // Subsection source components reference valid IDs
    for (const sub of section.subsections) {
      for (const compId of sub.sourceComponents) {
        if (!componentIds.has(compId)) {
          error(`Clause template subsection "${sub.id}": references unknown component "${compId}"`);
        }
      }

      // Check template placeholders
      const placeholders = sub.template.match(/\{\{([^}]+)\}\}/g) || [];
      for (const ph of placeholders) {
        const compId = ph.replace('{{', '').replace('}}', '');
        if (!componentIds.has(compId)) {
          error(`Clause template "${sub.id}": placeholder {{${compId}}} references unknown component`);
        }
      }
    }
  }
}

// ============================================================================
// Main
// ============================================================================

function main(): void {
  console.log('='.repeat(60));
  console.log('Indemnification Architect — Data Validation');
  console.log('='.repeat(60));
  console.log();

  // Load data
  const components = loadJSON<Component[]>('components.json');
  const interactions = loadJSON<Interaction[]>('interactions.json');
  const clauseTemplates = loadJSON<ClauseTemplate>('clauseTemplates.json');

  if (!components || !interactions) {
    console.log();
    console.log('CRITICAL: Required data files missing or invalid.');
    errors.forEach(e => console.log(e));
    process.exit(1);
  }

  const componentIds = new Set(components.map(c => c.id));

  // Run validations
  validateComponents(components);
  validateInteractions(interactions, componentIds);
  validateInteractionCrossRefs(components, interactions);
  validateClauseTemplates(clauseTemplates, componentIds);

  // Report
  console.log();
  console.log('='.repeat(60));
  console.log('RESULTS');
  console.log('='.repeat(60));

  if (warnings.length > 0) {
    console.log(`\n${warnings.length} warning(s):`);
    warnings.forEach(w => console.log(`  ${w}`));
  }

  if (errors.length > 0) {
    console.log(`\n${errors.length} error(s):`);
    errors.forEach(e => console.log(`  ${e}`));
    console.log('\n❌ VALIDATION FAILED');
    process.exit(1);
  } else {
    console.log('\n✅ ALL VALIDATIONS PASSED');
    process.exit(0);
  }
}

main();
