const assert = require("node:assert/strict")
const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { spawnSync } = require("node:child_process")
const test = require("node:test")

const cli = path.resolve(__dirname, "../bin/cli.js")

function run(args, cwd) {
  return spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" })
}

test("dry run reports the core graph without writing", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "coding-rules-dry-"))
  const result = run(["init", "--dry-run"], cwd)
  assert.equal(result.status, 0)
  assert.match(result.stdout, /would add\s+AGENTS\.md/)
  assert.match(result.stdout, /docs[\\/]standards[\\/]security\.md/)
  assert.equal(fs.existsSync(path.join(cwd, "AGENTS.md")), false)
})

test("init installs a complete linked standards graph", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "coding-rules-init-"))
  const result = run(["init"], cwd)
  assert.equal(result.status, 0)
  assert.equal(fs.existsSync(path.join(cwd, "AGENTS.md")), true)
  assert.equal(fs.existsSync(path.join(cwd, "docs", "index.md")), true)
  assert.equal(
    fs.existsSync(path.join(cwd, "docs", "standards", "verification.md")),
    true,
  )

  const pages = []
  function collect(directory) {
    for (const name of fs.readdirSync(directory)) {
      const absolute = path.join(directory, name)
      if (fs.statSync(absolute).isDirectory()) collect(absolute)
      else if (name.endsWith(".md")) pages.push(absolute)
    }
  }
  collect(path.join(cwd, "docs"))

  for (const page of pages) {
    const content = fs.readFileSync(page, "utf8")
    if (path.basename(page) === "index.md") {
      assert.match(content, /^---\n[\s\S]*okf_version: "0\.1"/)
    } else {
      assert.match(content, /^---\n/)
      assert.match(content, /^type: \S+/m)
    }
    for (const match of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(match[1])) continue
      const target = path.resolve(path.dirname(page), match[1].split("#")[0])
      assert.equal(fs.existsSync(target), true, `${page} links to missing ${target}`)
    }
  }
})

test("init preserves conflicting files unless forced", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "coding-rules-conflict-"))
  fs.writeFileSync(path.join(cwd, "AGENTS.md"), "user-owned\n")
  const blocked = run(["init"], cwd)
  assert.equal(blocked.status, 1)
  assert.equal(fs.readFileSync(path.join(cwd, "AGENTS.md"), "utf8"), "user-owned\n")

  const forced = run(["init", "--force"], cwd)
  assert.equal(forced.status, 0)
  assert.match(fs.readFileSync(path.join(cwd, "AGENTS.md"), "utf8"), /Agent Guide/)
})

test("legacy templates remain discoverable", () => {
  const result = run(["legacy", "--type", "cursor"], process.cwd())
  assert.equal(result.status, 0)
  assert.match(result.stdout, /seo\/seo-best-practices/)
})
