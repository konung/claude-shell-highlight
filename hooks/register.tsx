import type { Register } from 'claude-code'
import { format } from './format'
import { splitHeredocs } from './segments'

// Bash input is typed `unknown` on every render site; read only what we draw.
function commandOf(input: unknown): string | undefined {
  const command = (input as { command?: unknown } | null)?.command
  return typeof command === 'string' && command.length > 0 ? command : undefined
}

export const register: Register = on => {
  // The transcript folds shell commands into one count line ("ran 2 shell
  // commands"), so no ToolUse row exists for them. Unfold any group that holds
  // a Bash call; each call then draws as a ToolUse row, coloured below.
  on('ui.render', { component: 'ToolGroup' }, ($, e, next) => {
    const hasBash = e.props.calls.some(call => call.tool === 'Bash')
    return next(hasBash ? { ...e, props: { ...e.props, isExpanded: true } } : e)
  })

  // The permission prompt draws the command in plain text. Colour it here, above
  // the host's own prompt, which still carries the question and its options.
  // shortcut: the host's plain copy of the command stays below, because the
  // engine makes the asked call read-only and Ask must be drawn by exactly one
  // host node; remove this once the host lets a mod replace that part.
  on('ui.render', { component: 'Ask' }, async ($, e, next) => {
    const command = e.props.tool === 'Bash' ? commandOf(e.props.input) : undefined
    if (command === undefined) {
      return next(e)
    }

    const { Box, Code } = $.ui.resolve(e)
    // What is being approved is shown as written: colour, but no reformatting.
    const segments = splitHeredocs(command)
    return (
      <Box flexDirection="column">
        <Box flexDirection="column" borderStyle="quote" borderDimColor paddingLeft={1}>
          {segments.map(segment => (
            <Code {...segment} wrap="wrap" />
          ))}
        </Box>
        {await next(e)}
      </Box>
    )
  })

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const command = e.props.tool === 'Bash' ? commandOf(e.props.input) : undefined
    if (command === undefined) {
      return next(e)
    }

    const { Box, Text, Code } = $.ui.resolve(e)
    const description = (e.props.input as { description?: unknown }).description
    const title = typeof description === 'string' && description !== '' ? description : 'Bash'
    const state = e.props.isRunning ? ' · running' : e.props.isErrored ? ' · failed' : ''
    const segments = splitHeredocs(await format($, command))

    // A quote rule on the left keeps a wrapped command grouped under its title.
    return (
      <Box flexDirection="column" marginTop={1}>
        <Text dimColor>
          {title}
          {state}
        </Text>
        <Box flexDirection="column" borderStyle="quote" borderDimColor paddingLeft={1}>
          {segments.map(segment => (
            <Code {...segment} wrap="wrap" />
          ))}
        </Box>
      </Box>
    )
  })
}
