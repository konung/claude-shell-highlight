import type { EngineInterface } from 'claude-code'

// A row redraws often and a command never changes: run shfmt once for each.
const formatted = new Map<string, Promise<string>>()

// Layout is a nicety: without shfmt, or on a command it cannot parse (one still
// streaming in, fish syntax), the command is drawn as written.
export function format($: EngineInterface, command: string): Promise<string> {
  let result = formatted.get(command)
  if (result === undefined) {
    result = $.process
      .run(['shfmt', '-ln', 'bash', '-i', '2', '-ci', '-bn', '-sr'], { stdin: command, timeoutMs: 2000 })
      .then(
        ({ exitCode, stdout }) => (exitCode === 0 ? stdout.replace(/\n+$/, '') : command),
        () => command,
      )
    if (formatted.size >= 500) formatted.clear()
    formatted.set(command, result)
  }
  return result
}
