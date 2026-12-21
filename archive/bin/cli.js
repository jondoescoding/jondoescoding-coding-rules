#!/usr/bin/env node

const fs = require("node:fs")
const path = require("node:path")

const root = path.resolve(__dirname, "..")
const targetRoot = process.cwd()

const CORE_FILES = [
  ["blueprints/codex/AGENTS.md", "AGENTS.md"],
  ["blueprints/codex/docs/index.md", "docs/index.md"],
  ["standards/coding-practices.md", "docs/standards/coding-practices.md"],
  ["standards/architecture.md", "docs/standards/architecture.md"],
  ["standards/security.md", "docs/standards/security.md"],
  ["standards/testing.md", "docs/standards/testing.md"],
  ["standards/verification.md", "docs/standards/verification.md"],
  ["standards/dependencies.md", "docs/standards/dependencies.md"],
  ["standards/change-safety.md", "docs/standards/change-safety.md"],
]

const LEGACY_TARGETS = {
  cursor: {
    destination: ".cursor/rules",
    source: "templates/cursor-rules",
  },
  "claude-code": {
    destination: ".claude",
    source: "templates/.claude",
  },
}

function usage() {
  console.log(`
JonDoesCoding Repository Standards

Usage:
  jondoescoding-coding-rules init [--dry-run] [--force]
  jondoescoding-coding-rules list
  jondoescoding-coding-rules legacy --type <cursor|claude-code> [--all|template]

Commands:
  init      Install the Codex-ready AGENTS.md and linked standards graph.
  list      List the standards included in the initialization bundle.
  legacy    Install an existing Cursor or Claude Code template.

Safety:
  Existing files are never overwritten unless --force is supplied.
  --dry-run prints the planned paths without writing.
`)
}

function copyFile(sourceRelative, destinationRelative, options) {
  const source = path.join(root, sourceRelative)
  const destination = path.join(targetRoot, destinationRelative)
  const content = fs.readFileSync(source)

  if (fs.existsSync(destination)) {
    const existing = fs.readFileSync(destination)
    if (existing.equals(content)) {
      console.log(`unchanged  ${destinationRelative}`)
      return "unchanged"
    }
    if (!options.force) {
      console.error(`conflict   ${destinationRelative}`)
      return "conflict"
    }
  }

  console.log(`${options.dryRun ? "would add" : "installed"}  ${destinationRelative}`)
  if (!options.dryRun) {
    fs.mkdirSync(path.dirname(destination), { recursive: true })
    fs.writeFileSync(destination, content)
  }
  return "installed"
}

function initialize(options) {
  let conflicts = 0
  for (const [source, destination] of CORE_FILES) {
    if (copyFile(source, destination, options) === "conflict") conflicts++
  }
  if (conflicts > 0) {
    console.error(
      `\nStopped with ${conflicts} conflict${conflicts === 1 ? "" : "s"}. Review the existing files or rerun with --force.`,
    )
    process.exitCode = 1
    return
  }
  console.log(
    `\n${options.dryRun ? "Plan complete" : "Repository standards initialized"}. Start at AGENTS.md.`,
  )
}

function listStandards() {
  for (const [, destination] of CORE_FILES.slice(2)) {
    console.log(destination)
  }
}

function discoverTemplates(directory, prefix = "") {
  if (!fs.existsSync(directory)) return []
  return fs.readdirSync(directory).flatMap((name) => {
    const absolute = path.join(directory, name)
    const relative = prefix ? `${prefix}/${name}` : name
    if (fs.statSync(absolute).isDirectory()) {
      return discoverTemplates(absolute, relative)
    }
    return /\.(md|mdc|json)$/.test(name)
      ? [relative.replace(/\.(md|mdc|json)$/, "")]
      : []
  })
}

function installLegacy(args, options) {
  const typeIndex = args.indexOf("--type")
  const type = typeIndex >= 0 ? args[typeIndex + 1] : undefined
  const config = LEGACY_TARGETS[type]
  if (!config) {
    console.error("legacy requires --type cursor or --type claude-code")
    process.exitCode = 1
    return
  }
  const sourceRoot = path.join(root, config.source)
  const available = discoverTemplates(sourceRoot)
  const requested = args.includes("--all")
    ? available
    : args.filter((arg, index) => !arg.startsWith("--") && index !== typeIndex + 1)
  if (requested.length === 0) {
    for (const item of available) console.log(item)
    return
  }
  for (const template of requested) {
    const match = [".md", ".mdc", ".json"]
      .map((extension) => `${template}${extension}`)
      .find((candidate) => fs.existsSync(path.join(sourceRoot, candidate)))
    if (!match) {
      console.error(`missing    ${template}`)
      process.exitCode = 1
      continue
    }
    copyFile(
      path.join(config.source, match),
      path.join(config.destination, match),
      options,
    )
  }
}

function main() {
  const args = process.argv.slice(2)
  const command = args[0]
  const options = {
    dryRun: args.includes("--dry-run"),
    force: args.includes("--force"),
  }

  if (!command || command === "--help" || command === "-h" || command === "help") {
    usage()
    return
  }
  if (command === "init") {
    initialize(options)
    return
  }
  if (command === "list") {
    listStandards()
    return
  }
  if (command === "legacy") {
    installLegacy(args.slice(1), options)
    return
  }
  console.error(`Unknown command: ${command}`)
  usage()
  process.exitCode = 1
}

main()
