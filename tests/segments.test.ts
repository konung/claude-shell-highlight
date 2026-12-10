import { expect, test } from 'claude-code/testing'
import { splitHeredocs } from '../hooks/segments'

test('a command without a heredoc is one bash segment', async () => {
  expect(splitHeredocs('ls -la && pwd')).toEqual([{ source: 'ls -la && pwd', language: 'bash' }])
})

test('the delimiter names the language of the body', async () => {
  expect(splitHeredocs("ruby <<'RUBY'\nputs 1\nRUBY\necho done")).toEqual([
    { source: "ruby <<'RUBY'", language: 'bash' },
    { source: 'puts 1', language: 'ruby' },
    { source: 'RUBY\necho done', language: 'bash' },
  ])
})

test('a file the heredoc is written to names the language', async () => {
  const [, body] = splitHeredocs("cat > /tmp/ask.rb <<'EOF'\nputs 1\nEOF")
  expect(body).toEqual({ source: 'puts 1', path: '/tmp/ask.rb' })
})

test('the program reading the heredoc names the language', async () => {
  const [, body] = splitHeredocs('python3 - <<EOF\nprint(1)\nEOF')
  expect(body).toEqual({ source: 'print(1)', language: 'python' })
})

test('a heredoc nothing identifies is left plain', async () => {
  const [, body] = splitHeredocs('git commit -F - <<EOF\nfix: a thing\nEOF')
  expect(body).toEqual({ source: 'fix: a thing' })
})

test('two heredocs on one line are read in order', async () => {
  const segments = splitHeredocs('diff <<SQL /dev/fd/3 3<<JSON\nselect 1\nSQL\n{}\nJSON')
  expect(segments).toEqual([
    { source: 'diff <<SQL /dev/fd/3 3<<JSON', language: 'bash' },
    { source: 'select 1', language: 'sql' },
    { source: 'SQL', language: 'bash' },
    { source: '{}', language: 'json' },
    { source: 'JSON', language: 'bash' },
  ])
})

test('a here-string and a bit shift are not heredocs', async () => {
  const command = 'grep a <<<word\necho $((1<<2))'
  expect(splitHeredocs(command)).toEqual([{ source: command, language: 'bash' }])
})
