// A command past either limit is a script: it stays folded until opened.
const MAX_LINES = 3
const MAX_CHARACTERS = 200

function isShort(input: unknown): boolean {
  const command = (input as { command?: unknown } | null)?.command
  return typeof command === 'string' && command.length <= MAX_CHARACTERS && command.trim().split('\n').length <= MAX_LINES
}

// A group unfolds as a whole, so one script in it keeps the whole group folded.
export function shouldUnfold(calls: readonly { tool: string; input: unknown }[]): boolean {
  const shellCalls = calls.filter(call => call.tool === 'Bash')
  return shellCalls.length > 0 && shellCalls.every(call => isShort(call.input))
}
