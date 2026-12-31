import { build } from 'esbuild'
import { execFile } from 'node:child_process'
import { access } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const packageRoot = fileURLToPath(new URL('../../..', import.meta.url))

// The @lvce-editor/api dependency tree is pinned separately from the benchmark's own dependencies, because
// the benchmark server resolves a newer @lvce-editor/rpc that the API 9.57.0 bundle does not work with.
const fixtureDependenciesRoot = join(packageRoot, 'fixture-dependencies')
const fixtureDependenciesNodeModules = join(fixtureDependenciesRoot, 'node_modules')

// explorer-view's e2e fixtures that are bundled before the tests run. Their dist output is git-ignored,
// so a freshly downloaded test checkout does not contain it.
const directoryCacheFixture = 'sample.directory-cache'

export interface ExplorerFixtureBuildResult {
  readonly built: boolean
  readonly outfile: string
}

const exists = async (path: string): Promise<boolean> => {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

const ensureFixtureDependencies = async (): Promise<void> => {
  if (await exists(join(fixtureDependenciesNodeModules, '@lvce-editor', 'api', 'package.json'))) {
    return
  }
  try {
    // npm is npm.cmd on Windows, which execFile cannot start without a shell.
    await execFileAsync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], {
      cwd: fixtureDependenciesRoot,
      shell: process.platform === 'win32',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(`Could not install the explorer-view fixture dependencies in ${fixtureDependenciesRoot}: ${message}`)
  }
}

// Mirrors the second build() call in explorer-view packages/build/src/build.ts.
export const buildDirectoryCacheFixture = async (testPath: string): Promise<ExplorerFixtureBuildResult> => {
  const fixtureRoot = join(testPath, 'fixtures', directoryCacheFixture)
  const entryPoint = join(fixtureRoot, 'main.ts')
  const outfile = join(fixtureRoot, 'dist', 'main.js')
  if (!(await exists(entryPoint))) {
    // Other explorer-view refs may not ship this fixture; the test that uses it then reports its own failure.
    return { built: false, outfile }
  }
  await ensureFixtureDependencies()
  try {
    await build({
      bundle: true,
      entryPoints: [entryPoint],
      external: ['node:*', 'electron', 'ws'],
      format: 'esm',
      // The downloaded tests only contain packages/e2e, so the fixture's @lvce-editor/api import resolves here.
      nodePaths: [fixtureDependenciesNodeModules],
      outfile,
      platform: 'browser',
      target: 'esnext',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(`Could not build the explorer-view ${directoryCacheFixture} fixture from ${entryPoint}: ${message}`)
  }
  if (!(await exists(outfile))) {
    throw new Error(`Building the explorer-view ${directoryCacheFixture} fixture did not create ${outfile}`)
  }
  return { built: true, outfile }
}
