import { statusBarAllowedFailures } from '../AllowedFailures/AllowedFailures.ts'
import { runDetailedBenchmark } from '../RunDetailed/RunDetailed.ts'
import { getStatusBarWorkerTests } from '../StatusBarWorker/StatusBarWorker.ts'

await runDetailedBenchmark({
  allowedFailures: statusBarAllowedFailures,
  getTests: getStatusBarWorkerTests,
  outputPath: 'status-bar-benchmark',
})
