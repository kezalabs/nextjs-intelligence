#!/usr/bin/env node

/**
 * Validation script for the Next.js Intelligence Cursor plugin.
 * Checks that the plugin structure is correct, all files have valid
 * frontmatter, and no build system files exist.
 *
 * Usage: node scripts/validate-template.mjs
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'fs'
import { join, resolve } from 'path'

const ROOT = resolve(import.meta.dirname, '..')
let errors = 0
let warnings = 0

function error(msg) {
  console.error(`  ERROR: ${msg}`)
  errors++
}

function warn(msg) {
  console.warn(`  WARN:  ${msg}`)
  warnings++
}

function pass(msg) {
  console.log(`  OK:    ${msg}`)
}

// ─── 1. Check plugin.json ───────────────────────────────────────────────────

console.log('\n--- Checking plugin.json ---')

const pluginJsonPath = join(ROOT, '.cursor-plugin', 'plugin.json')
if (!existsSync(pluginJsonPath)) {
  error('.cursor-plugin/plugin.json does not exist')
} else {
  try {
    const pluginJson = JSON.parse(readFileSync(pluginJsonPath, 'utf-8'))
    const requiredFields = ['name', 'displayName', 'version', 'description', 'author']

    for (const field of requiredFields) {
      if (!pluginJson[field]) {
        error(`plugin.json missing required field: ${field}`)
      } else {
        pass(`plugin.json has "${field}": "${pluginJson[field]}"`)
      }
    }

    // Validate version format
    if (pluginJson.version && !/^\d+\.\d+\.\d+$/.test(pluginJson.version)) {
      error(`plugin.json version "${pluginJson.version}" is not valid semver (expected X.Y.Z)`)
    }
  } catch (e) {
    error(`plugin.json is not valid JSON: ${e.message}`)
  }
}

// ─── 2. Check rule files (.mdc) ─────────────────────────────────────────────

console.log('\n--- Checking rule files ---')

const rulesDir = join(ROOT, 'rules')
if (!existsSync(rulesDir)) {
  error('rules/ directory does not exist')
} else {
  const ruleFiles = readdirSync(rulesDir).filter(f => f.endsWith('.mdc'))

  if (ruleFiles.length === 0) {
    error('No .mdc files found in rules/')
  } else {
    pass(`Found ${ruleFiles.length} rule file(s)`)
  }

  for (const file of ruleFiles) {
    const content = readFileSync(join(rulesDir, file), 'utf-8')

    // Check frontmatter
    if (!content.startsWith('---')) {
      error(`${file}: Missing frontmatter (must start with ---)`)
      continue
    }

    const frontmatterEnd = content.indexOf('---', 3)
    if (frontmatterEnd === -1) {
      error(`${file}: Frontmatter not closed (missing closing ---)`)
      continue
    }

    const frontmatter = content.slice(3, frontmatterEnd).trim()

    // Check required frontmatter fields
    if (!frontmatter.includes('description:')) {
      error(`${file}: Missing "description" in frontmatter`)
    }

    if (!frontmatter.includes('alwaysApply:')) {
      error(`${file}: Missing "alwaysApply" in frontmatter`)
    }

    // Check that body has content
    const body = content.slice(frontmatterEnd + 3).trim()
    if (body.length < 50) {
      warn(`${file}: Body content is very short (${body.length} chars). Expected substantive content.`)
    } else {
      pass(`${file}: Valid frontmatter, ${body.length} chars of content`)
    }
  }
}

// ─── 3. Check skill directories ─────────────────────────────────────────────

console.log('\n--- Checking skill files ---')

const skillsDir = join(ROOT, 'skills')
if (!existsSync(skillsDir)) {
  error('skills/ directory does not exist')
} else {
  const skillDirs = readdirSync(skillsDir).filter(f => {
    return statSync(join(skillsDir, f)).isDirectory()
  })

  if (skillDirs.length === 0) {
    error('No skill directories found in skills/')
  } else {
    pass(`Found ${skillDirs.length} skill director(ies)`)
  }

  for (const dir of skillDirs) {
    const skillMdPath = join(skillsDir, dir, 'SKILL.md')

    if (!existsSync(skillMdPath)) {
      error(`skills/${dir}/SKILL.md does not exist`)
      continue
    }

    const content = readFileSync(skillMdPath, 'utf-8')

    // Check frontmatter
    if (!content.startsWith('---')) {
      error(`skills/${dir}/SKILL.md: Missing frontmatter`)
      continue
    }

    const frontmatterEnd = content.indexOf('---', 3)
    if (frontmatterEnd === -1) {
      error(`skills/${dir}/SKILL.md: Frontmatter not closed`)
      continue
    }

    const frontmatter = content.slice(3, frontmatterEnd).trim()

    if (!frontmatter.includes('name:')) {
      error(`skills/${dir}/SKILL.md: Missing "name" in frontmatter`)
    }

    if (!frontmatter.includes('description:')) {
      error(`skills/${dir}/SKILL.md: Missing "description" in frontmatter`)
    }

    const body = content.slice(frontmatterEnd + 3).trim()
    if (body.length < 50) {
      warn(`skills/${dir}/SKILL.md: Body content is very short (${body.length} chars)`)
    } else {
      pass(`skills/${dir}/SKILL.md: Valid frontmatter, ${body.length} chars of content`)
    }
  }
}

// ─── 4. Check that no build system files exist ──────────────────────────────

console.log('\n--- Checking for prohibited files ---')

const prohibited = ['package.json', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'node_modules']
for (const file of prohibited) {
  if (existsSync(join(ROOT, file))) {
    error(`Prohibited file/directory found: ${file} (this is a static-files-only plugin)`)
  } else {
    pass(`No ${file} found`)
  }
}

// ─── 5. Check for required project files ────────────────────────────────────

console.log('\n--- Checking required project files ---')

const requiredFiles = ['CLAUDE.md', 'LICENSE', 'README.md']
for (const file of requiredFiles) {
  if (existsSync(join(ROOT, file))) {
    pass(`${file} exists`)
  } else {
    warn(`${file} is missing (recommended)`)
  }
}

// ─── Summary ────────────────────────────────────────────────────────────────

console.log('\n' + '='.repeat(50))
if (errors > 0) {
  console.log(`FAILED: ${errors} error(s), ${warnings} warning(s)`)
  process.exit(1)
} else if (warnings > 0) {
  console.log(`PASSED with ${warnings} warning(s)`)
  process.exit(0)
} else {
  console.log('PASSED: All checks passed!')
  process.exit(0)
}
