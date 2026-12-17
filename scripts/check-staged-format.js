import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { check, getFileInfo, resolveConfig } from 'prettier'

const git = (args) =>
  execFileSync('git', ['--literal-pathspecs', ...args], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })

async function main() {
  const paths = git([
    'diff',
    '--cached',
    '--name-only',
    '--diff-filter=ACMR',
    '--no-ext-diff',
    '-z',
    '--',
  ])
    .split('\0')
    .filter(Boolean)

  const unformatted = []
  for (const path of paths) {
    const entry = git(['ls-files', '--stage', '--', path])
    if (!entry.startsWith('100644 ') && !entry.startsWith('100755 ')) continue
    const file = resolve(path)
    const info = await getFileInfo(file, {
      ignorePath: ['.gitignore', '.prettierignore'],
    })
    if (info.ignored || !info.inferredParser) continue

    const contents = git(['show', `:${path}`])
    const config = await resolveConfig(file)
    if (!(await check(contents, { ...config, filepath: file }))) {
      unformatted.push(path)
    }
  }

  if (unformatted.length) {
    console.error('Prettier formatting required for staged files:')
    for (const path of unformatted) console.error(`  ${JSON.stringify(path)}`)
    console.error(
      'Format and review these files, then update the staged changes. Partially staged files require care.',
    )
    process.exitCode = 1
  } else {
    console.log('Staged files pass Prettier.')
  }
}

main().catch((error) => {
  console.error('Unable to check staged formatting:', error)
  process.exitCode = 1
})
