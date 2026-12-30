import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getBenchmarkTests, type BenchmarkTests } from '../BenchmarkTests/BenchmarkTests.ts'

const packageRoot = fileURLToPath(new URL('../../..', import.meta.url))
const temporaryRoot = join(packageRoot, '.tmp')

export const getTitleBarWorkerTests = async (): Promise<BenchmarkTests> => {
  return getBenchmarkTests({
    defaultCommit: '89def3468b7140c32a6374a32132992b019da9a9',
    defaultRef: 'v4.34.0',
    downloadRoot: join(temporaryRoot, 'title-bar-worker'),
    id: 'title-bar-worker',
    label: 'Title bar',
    localPath: process.env.TITLE_BAR_WORKER_PATH,
    ref: process.env.TITLE_BAR_WORKER_REF,
    repositoryUrl: 'https://github.com/lvce-editor/title-bar-worker.git',
    temporaryRoot,
  })
}
