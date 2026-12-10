/** A run of one command drawn in one language; neither field draws it plain. */
export type Segment = { source: string; language?: string; path?: string }

// `<<EOF`, `<<-'EOF'`, `<<"EOF"`; not `<<<word`, and not a bit shift (`1<<2`).
const HEREDOC = /(?<!<)<<(-?)\s*(["']?)([A-Za-z_]\w*)\2/g

const BY_DELIMITER: Record<string, string> = {
  BASH: 'bash',
  CSS: 'css',
  HTML: 'html',
  JS: 'javascript',
  JSON: 'json',
  PY: 'python',
  PYTHON: 'python',
  RB: 'ruby',
  RUBY: 'ruby',
  SH: 'bash',
  SQL: 'sql',
  TS: 'typescript',
  YAML: 'yaml',
  YML: 'yaml',
}

const BY_PROGRAM: [RegExp, string][] = [
  [/\bruby\b/, 'ruby'],
  [/\bpython3?\b/, 'python'],
  [/\bnode\b/, 'javascript'],
  [/\b(psql|sqlite3|mysql)\b/, 'sql'],
  [/\b(bash|sh|zsh)\b/, 'bash'],
]

// The file written to (`> app.rb`, `tee app.rb`) says most about the body.
const TARGET = /(?:>|\btee\s)\s*["']?([^\s"'<>|;&]+\.\w+)/

function languageOf(openingLine: string, delimiter: string): Omit<Segment, 'source'> {
  const named = BY_DELIMITER[delimiter.toUpperCase()]
  if (named !== undefined) {
    return { language: named }
  }
  const path = TARGET.exec(openingLine)?.[1]
  if (path !== undefined) {
    return { path }
  }
  const program = BY_PROGRAM.find(([pattern]) => pattern.test(openingLine))
  return program === undefined ? {} : { language: program[1] }
}

// shortcut: reads lines, not shell grammar, so a quoted "<<WORD" would colour
// the lines after it as a heredoc; parse the command if that ever shows up.
export function splitHeredocs(command: string): Segment[] {
  const segments: Segment[] = []
  let shell: string[] = []
  let body: string[] = []
  const open: { delimiter: string; isIndented: boolean; style: Omit<Segment, 'source'> }[] = []

  const flushShell = () => {
    if (shell.length > 0) segments.push({ source: shell.join('\n'), language: 'bash' })
    shell = []
  }
  const flushBody = () => {
    if (body.length > 0) segments.push({ source: body.join('\n'), ...open[0]!.style })
    body = []
  }

  for (const line of command.split('\n')) {
    const current = open[0]
    if (current === undefined) {
      shell.push(line)
      for (const [, dash, , delimiter] of line.matchAll(HEREDOC)) {
        open.push({ delimiter: delimiter!, isIndented: dash === '-', style: languageOf(line, delimiter!) })
      }
      if (open.length > 0) flushShell()
    } else if ((current.isIndented ? line.replace(/^\t+/, '') : line) === current.delimiter) {
      flushBody()
      open.shift()
      shell.push(line)
      if (open.length > 0) flushShell()
    } else {
      body.push(line)
    }
  }

  // A command still streaming in has no closing line yet.
  if (open.length > 0) flushBody()
  flushShell()
  return segments
}
