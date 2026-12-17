import type { Entry } from "../runtime/catalog.ts"
export interface Command extends Entry {
  navigateBefore?: string | boolean
  func?: Function
  pipeline?: unknown[]
}
export function getRegistry(): Map<string, Command>
export function runCommand(
  command: Command,
  page: CDPBasePage | null,
  args: Record<string, unknown>,
  debug: boolean,
): Promise<unknown>
export function prepareCommandArgs(command: Command, args: Record<string, unknown>): Record<string, unknown>
export function buildEvaluateExpression(
  script: string | ((...args: never[]) => unknown),
  args?: unknown[],
): string
export class CDPBasePage {
  pressKey(key: string): Promise<void>
  sleep(seconds: number): Promise<void>
  wait(seconds: number | { time: number }): Promise<void>
  getCookies(options: { url?: string; domain?: string }): Promise<unknown[]>
}
