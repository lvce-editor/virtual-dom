import * as GetEventListenerArg from '../GetEventListenerArg/GetEventListenerArg.ts'

export const getEventListenerArgs = (
  params: readonly string[],
  event: unknown,
): readonly unknown[] => {
  const serialized: unknown[] = Array.from(params, (param) =>
    GetEventListenerArg.getEventListenerArg(param, event),
  )
  return serialized
}
