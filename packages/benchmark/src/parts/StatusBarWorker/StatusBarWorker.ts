import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getBenchmarkTests, type BenchmarkTests } from '../BenchmarkTests/BenchmarkTests.ts'

const packageRoot = fileURLToPath(new URL('../../..', import.meta.url))
const temporaryRoot = join(packageRoot, '.tmp')

export const getStatusBarWorkerTests = async (): Promise<BenchmarkTests> => {
  return getBenchmarkTests({
    defaultCommit: 'fedfe7cbfb9f924beb97c34632ec1eb517c12a9e',
    defaultRef: 'v3.43.0',
    downloadRoot: join(temporaryRoot, 'status-bar-worker'),
    id: 'status-bar-worker',
    label: 'Status bar',
    localPath: process.env.STATUS_BAR_WORKER_PATH,
    ref: process.env.STATUS_BAR_WORKER_REF,
    repositoryUrl: 'https://github.com/lvce-editor/status-bar-worker.git',
    temporaryRoot,
  })
}
