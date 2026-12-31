import assert from 'node:assert/strict'
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { buildDirectoryCacheFixture } from '../src/parts/BuildExplorerFixtures/BuildExplorerFixtures.ts'

const createTestPath = async (): Promise<string> => {
  return mkdtemp(join(tmpdir(), 'benchmark-explorer-fixtures-'))
}

const writeFixture = async (testPath: string, source: string): Promise<void> => {
  const fixtureRoot = join(testPath, 'fixtures', 'sample.directory-cache')
  await mkdir(fixtureRoot, { recursive: true })
  await writeFile(join(fixtureRoot, 'main.ts'), source)
}

void test('buildDirectoryCacheFixture bundles main.ts into dist/main.js', async () => {
  const testPath = await createTestPath()
  try {
    await writeFixture(testPath, `export const fixtureValue = 'directory-cache-fixture'\n`)
    const result = await buildDirectoryCacheFixture(testPath)
    assert.equal(result.built, true)
    assert.equal(result.outfile, join(testPath, 'fixtures', 'sample.directory-cache', 'dist', 'main.js'))
    const content = await readFile(result.outfile, 'utf8')
    assert.match(content, /directory-cache-fixture/)
  } finally {
    await rm(testPath, { force: true, recursive: true })
  }
})

void test('buildDirectoryCacheFixture resolves @lvce-editor/api from the benchmark package', async () => {
  const testPath = await createTestPath()
  try {
    await writeFixture(testPath, `const { activate } = await import('@lvce-editor/api')\nexport const hasActivate = typeof activate\n`)
    const result = await buildDirectoryCacheFixture(testPath)
    assert.equal(result.built, true)
    const content = await readFile(result.outfile, 'utf8')
    assert.doesNotMatch(content, /from ['"]@lvce-editor\/api['"]/)
  } finally {
    await rm(testPath, { force: true, recursive: true })
  }
})

void test('buildDirectoryCacheFixture skips a test checkout without this fixture', async () => {
  const testPath = await createTestPath()
  try {
    const result = await buildDirectoryCacheFixture(testPath)
    assert.equal(result.built, false)
    await assert.rejects(access(result.outfile))
  } finally {
    await rm(testPath, { force: true, recursive: true })
  }
})

void test('buildDirectoryCacheFixture reports a fixture that fails to build', async () => {
  const testPath = await createTestPath()
  try {
    await writeFixture(testPath, `export const broken = (\n`)
    await assert.rejects(buildDirectoryCacheFixture(testPath), (error: unknown) => {
      assert.ok(error instanceof Error)
      assert.match(error.message, /Could not build the explorer-view sample\.directory-cache fixture/)
      return true
    })
  } finally {
    await rm(testPath, { force: true, recursive: true })
  }
})
