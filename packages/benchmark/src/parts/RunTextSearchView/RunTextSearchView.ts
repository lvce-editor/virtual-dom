import { textSearchViewAllowedFailures } from '../AllowedFailures/AllowedFailures.ts'
import { runDetailedBenchmark } from '../RunDetailed/RunDetailed.ts'
import { getTextSearchViewTests } from '../TextSearchView/TextSearchView.ts'

await runDetailedBenchmark({
  allowedFailures: textSearchViewAllowedFailures,
  getTests: getTextSearchViewTests,
  outputPath: 'text-search-view-benchmark',
})
