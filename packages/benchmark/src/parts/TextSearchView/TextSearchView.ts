import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getBenchmarkTests, type BenchmarkTests } from '../BenchmarkTests/BenchmarkTests.ts'

const packageRoot = fileURLToPath(new URL('../../..', import.meta.url))
const temporaryRoot = join(packageRoot, '.tmp')

export const getTextSearchViewTests = async (): Promise<BenchmarkTests> => {
  return getBenchmarkTests({
    defaultCommit: 'ebcf8281b938cb976e6bc0a4e6f3bfdb384b31b7',
    defaultRef: 'v1.35.3',
    downloadRoot: join(temporaryRoot, 'text-search-view'),
    id: 'text-search-view',
    label: 'Text search',
    localPath: process.env.TEXT_SEARCH_VIEW_PATH,
    ref: process.env.TEXT_SEARCH_VIEW_REF,
    repositoryUrl: 'https://github.com/lvce-editor/text-search-view.git',
    temporaryRoot,
  })
}
