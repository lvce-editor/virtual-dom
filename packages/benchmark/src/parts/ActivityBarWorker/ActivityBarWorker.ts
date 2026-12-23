import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getBenchmarkTests, type BenchmarkTests } from '../BenchmarkTests/BenchmarkTests.ts'

const packageRoot = fileURLToPath(new URL('../../..', import.meta.url))
const temporaryRoot = join(packageRoot, '.tmp')

export const getActivityBarWorkerTests = async (): Promise<BenchmarkTests> => {
  return getBenchmarkTests({
    defaultCommit: 'd63627f213555636ae1be7db720a16ecadee1a47',
    defaultRef: 'v7.32.0',
    downloadRoot: join(temporaryRoot, 'activity-bar-worker'),
    id: 'activity-bar-worker',
    label: 'Activity bar',
    localPath: process.env.ACTIVITY_BAR_WORKER_PATH,
    ref: process.env.ACTIVITY_BAR_WORKER_REF,
    repositoryUrl: 'https://github.com/lvce-editor/activity-bar-worker.git',
    temporaryRoot,
  })
}
