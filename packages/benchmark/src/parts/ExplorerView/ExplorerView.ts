import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getBenchmarkTests, type BenchmarkTests } from '../BenchmarkTests/BenchmarkTests.ts'
import { buildDirectoryCacheFixture } from '../BuildExplorerFixtures/BuildExplorerFixtures.ts'

const packageRoot = fileURLToPath(new URL('../../..', import.meta.url))
const temporaryRoot = join(packageRoot, '.tmp')

export const getExplorerViewTests = async (): Promise<BenchmarkTests> => {
  const tests = await getBenchmarkTests({
    defaultCommit: '2dc6be798639d0f7c0cc25b9af7dc631239cea11',
    defaultRef: 'v7.70.1',
    downloadRoot: join(temporaryRoot, 'explorer-view'),
    id: 'explorer-view',
    label: 'Explorer',
    localPath: process.env.EXPLORER_VIEW_PATH,
    ref: process.env.EXPLORER_VIEW_REF,
    repositoryUrl: 'https://github.com/lvce-editor/explorer-view.git',
    temporaryRoot,
  })
  // Extension fixtures are git-ignored in explorer-view, so the downloaded tests must build them before the server starts.
  await buildDirectoryCacheFixture(tests.testPath)
  return tests
}
