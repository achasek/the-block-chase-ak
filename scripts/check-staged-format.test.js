import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'

const script = resolve('scripts/check-staged-format.js')
let root

const git = (...args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8' })
const runCheck = () =>
  spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' })

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'staged-format-test-'))
  git('init', '-q')
  await writeFile(
    join(root, '.prettierrc.json'),
    '{"semi":false,"singleQuote":true,"trailingComma":"all"}\n',
  )
  await writeFile(join(root, '.prettierignore'), 'ignored.js\n')
})

afterEach(async () => {
  await rm(root, { recursive: true, force: true })
})

test('checks staged content rather than unstaged edits and leaves the index intact', async () => {
  const file = join(root, 'partially staged.js')
  await writeFile(file, "const answer = 'yes'\n")
  git('add', '--', 'partially staged.js')
  await writeFile(file, 'const answer="bad";\n')
  const before = git('status', '--porcelain')
  const passing = runCheck()
  assert.equal(passing.status, 0, passing.stderr)
  assert.equal(git('status', '--porcelain'), before)

  git('add', '--', 'partially staged.js')
  await writeFile(file, "const answer = 'yes'\n")
  const failing = runCheck()
  assert.equal(failing.status, 1)
  assert.match(failing.stderr, /partially staged\.js/)
  assert.equal(git('show', ':partially staged.js'), 'const answer="bad";\n')
})

test('skips ignored and unsupported files and accepts no staged files', async () => {
  assert.equal(runCheck().status, 0)
  await writeFile(join(root, 'ignored.js'), 'const bad=1;\n')
  await writeFile(join(root, 'notes.unknown'), 'not formatted')
  git('add', '--', 'ignored.js', 'notes.unknown')
  const result = runCheck()
  assert.equal(result.status, 0, result.stderr)
})

test('returns failure for invalid staged syntax', async () => {
  await writeFile(join(root, 'broken.js'), 'const = ;\n')
  git('add', '--', 'broken.js')
  const result = runCheck()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Unable to check staged formatting/)
})
