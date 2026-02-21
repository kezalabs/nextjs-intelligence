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
    // Per Cursor docs: only "name" is required; others are optional but recommended
    const requiredFields = ['name']
    const recommendedFields = ['version', 'description', 'author']

    for (const field of requiredFields) {
      if (!pluginJson[field]) {
        error(`plugin.json missing required field: ${field}`)
      } else {
        const display = typeof pluginJson[field] === 'object'
          ? JSON.stringify(pluginJson[field])
          : pluginJson[field]
        pass(`plugin.json has "${field}": ${display}`)
      }
    }

    for (const field of recommendedFields) {
      if (!pluginJson[field]) {
        warn(`plugin.json missing recommended field: ${field}`)
      } else {
        const display = typeof pluginJson[field] === 'object'
          ? JSON.stringify(pluginJson[field])
          : pluginJson[field]
        pass(`plugin.json has "${field}": ${display}`)
      }
    }

    // Validate name format (kebab-case, alphanumeric start/end)
    if (pluginJson.name && !/^[a-z0-9][a-z0-9.-]*[a-z0-9]$/.test(pluginJson.name)) {
      error(`plugin.json name "${pluginJson.name}" must be kebab-case, starting and ending with alphanumeric`)
    }

    // Validate version format
    if (pluginJson.version && !/^\d+\.\d+\.\d+$/.test(pluginJson.version)) {
      error(`plugin.json version "${pluginJson.version}" is not valid semver (expected X.Y.Z)`)
    }

    // Check for component type paths
    const componentPaths = ['rules', 'skills', 'agents', 'commands', 'hooks', 'mcpServers']
    for (const field of componentPaths) {
      if (pluginJson[field]) {
        pass(`plugin.json has "${field}": "${pluginJson[field]}"`)
      } else {
        warn(`plugin.json missing optional field: ${field}`)
      }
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
    } else {
      const nameMatch = frontmatter.match(/name:\s*(.+)/)
      if (nameMatch && !/^[a-z0-9][a-z0-9.-]*$/.test(nameMatch[1].trim())) {
        error(`skills/${dir}/SKILL.md: name "${nameMatch[1].trim()}" must be lowercase kebab-case`)
      }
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

// ─── 4. Check agent files (.md) ─────────────────────────────────────────────

console.log('\n--- Checking agent files ---')

const agentsDir = join(ROOT, 'agents')
if (!existsSync(agentsDir)) {
  error('agents/ directory does not exist')
} else {
  const agentFiles = readdirSync(agentsDir).filter(f => f.endsWith('.md'))

  if (agentFiles.length === 0) {
    error('No .md files found in agents/')
  } else {
    pass(`Found ${agentFiles.length} agent file(s)`)
  }

  for (const file of agentFiles) {
    const content = readFileSync(join(agentsDir, file), 'utf-8')

    // Check frontmatter
    if (!content.startsWith('---')) {
      error(`agents/${file}: Missing frontmatter (must start with ---)`)
      continue
    }

    const frontmatterEnd = content.indexOf('---', 3)
    if (frontmatterEnd === -1) {
      error(`agents/${file}: Frontmatter not closed (missing closing ---)`)
      continue
    }

    const frontmatter = content.slice(3, frontmatterEnd).trim()

    if (!frontmatter.includes('name:')) {
      error(`agents/${file}: Missing "name" in frontmatter`)
    } else {
      const nameMatch = frontmatter.match(/name:\s*(.+)/)
      if (nameMatch && !/^[a-z0-9][a-z0-9.-]*$/.test(nameMatch[1].trim())) {
        error(`agents/${file}: name "${nameMatch[1].trim()}" must be lowercase kebab-case`)
      }
    }

    if (!frontmatter.includes('description:')) {
      error(`agents/${file}: Missing "description" in frontmatter`)
    }

    const body = content.slice(frontmatterEnd + 3).trim()
    if (body.length < 100) {
      warn(`agents/${file}: Body content is very short (${body.length} chars). Agents should have detailed instructions.`)
    } else {
      pass(`agents/${file}: Valid frontmatter, ${body.length} chars of content`)
    }
  }
}

// ─── 5. Check command files (.md) ───────────────────────────────────────────

console.log('\n--- Checking command files ---')

const commandsDir = join(ROOT, 'commands')
if (!existsSync(commandsDir)) {
  error('commands/ directory does not exist')
} else {
  const commandFiles = readdirSync(commandsDir).filter(f => f.endsWith('.md'))

  if (commandFiles.length === 0) {
    error('No .md files found in commands/')
  } else {
    pass(`Found ${commandFiles.length} command file(s)`)
  }

  for (const file of commandFiles) {
    const content = readFileSync(join(commandsDir, file), 'utf-8')

    // Check frontmatter
    if (!content.startsWith('---')) {
      error(`commands/${file}: Missing frontmatter (must start with ---)`)
      continue
    }

    const frontmatterEnd = content.indexOf('---', 3)
    if (frontmatterEnd === -1) {
      error(`commands/${file}: Frontmatter not closed (missing closing ---)`)
      continue
    }

    const frontmatter = content.slice(3, frontmatterEnd).trim()

    if (!frontmatter.includes('name:')) {
      error(`commands/${file}: Missing "name" in frontmatter`)
    } else {
      const nameMatch = frontmatter.match(/name:\s*(.+)/)
      if (nameMatch && !/^[a-z0-9][a-z0-9.-]*$/.test(nameMatch[1].trim())) {
        error(`commands/${file}: name "${nameMatch[1].trim()}" must be lowercase kebab-case`)
      }
    }

    if (!frontmatter.includes('description:')) {
      error(`commands/${file}: Missing "description" in frontmatter`)
    }

    const body = content.slice(frontmatterEnd + 3).trim()
    if (body.length < 100) {
      warn(`commands/${file}: Body content is very short (${body.length} chars). Commands should have detailed step-by-step instructions.`)
    } else {
      pass(`commands/${file}: Valid frontmatter, ${body.length} chars of content`)
    }
  }
}

// ─── 6. Check hooks configuration ──────────────────────────────────────────

console.log('\n--- Checking hooks ---')

const hooksJsonPath = join(ROOT, 'hooks', 'hooks.json')
if (!existsSync(hooksJsonPath)) {
  error('hooks/hooks.json does not exist')
} else {
  try {
    const hooksJson = JSON.parse(readFileSync(hooksJsonPath, 'utf-8'))

    if (!hooksJson.hooks) {
      error('hooks.json missing "hooks" field')
    } else {
      const hookTypes = Object.keys(hooksJson.hooks)
      pass(`hooks.json has ${hookTypes.length} hook type(s): ${hookTypes.join(', ')}`)

      // Validate each hook entry has required fields
      for (const [hookType, entries] of Object.entries(hooksJson.hooks)) {
        if (!Array.isArray(entries)) {
          error(`hooks.json "${hookType}" should be an array`)
          continue
        }
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i]
          if (!entry.command) {
            error(`hooks.json "${hookType}[${i}]" missing "command" field`)
          }
          if (!entry.matcher) {
            warn(`hooks.json "${hookType}[${i}]" missing "matcher" field (will match all files)`)
          }
          // Check that the command script exists
          if (entry.command) {
            const scriptPath = join(ROOT, entry.command)
            if (!existsSync(scriptPath)) {
              error(`hooks.json "${hookType}[${i}]" command "${entry.command}" does not exist at ${scriptPath}`)
            } else {
              pass(`hooks.json "${hookType}[${i}]": ${entry.command} (matcher: ${entry.matcher || '*'})`)
            }
          }
        }
      }
    }
  } catch (e) {
    error(`hooks/hooks.json is not valid JSON: ${e.message}`)
  }
}

// ─── 7. Check MCP configuration ────────────────────────────────────────────

console.log('\n--- Checking MCP configuration ---')

const mcpJsonPath = join(ROOT, '.mcp.json')
if (!existsSync(mcpJsonPath)) {
  warn('.mcp.json does not exist (optional -- MCP server integration)')
} else {
  try {
    const mcpJson = JSON.parse(readFileSync(mcpJsonPath, 'utf-8'))

    if (!mcpJson.mcpServers) {
      error('.mcp.json missing "mcpServers" field')
    } else {
      const serverNames = Object.keys(mcpJson.mcpServers)
      pass(`.mcp.json has ${serverNames.length} MCP server(s): ${serverNames.join(', ')}`)

      for (const [name, config] of Object.entries(mcpJson.mcpServers)) {
        if (!config.command) {
          error(`.mcp.json server "${name}" missing "command" field`)
        } else {
          pass(`.mcp.json server "${name}": ${config.command} ${(config.args || []).join(' ')}`)
        }
      }
    }
  } catch (e) {
    error(`.mcp.json is not valid JSON: ${e.message}`)
  }
}

// ─── 8. Check that no build system files exist ──────────────────────────────

console.log('\n--- Checking for prohibited files ---')

const prohibited = ['package.json', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'node_modules']
for (const file of prohibited) {
  if (existsSync(join(ROOT, file))) {
    error(`Prohibited file/directory found: ${file} (this is a static-files-only plugin)`)
  } else {
    pass(`No ${file} found`)
  }
}

// ─── 9. Check for required project files ────────────────────────────────────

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
