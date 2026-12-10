import { expect, test } from 'claude-code/testing'
import { shouldUnfold } from '../hooks/fold'

const bash = (command: string) => ({ tool: 'Bash', input: { command } })
const read = { tool: 'Read', input: { file_path: '/tmp/a' } }

test('a group of short commands unfolds', () => {
  expect(shouldUnfold([bash('git status'), read, bash('cd docs\nls\npwd')])).toBe(true)
})

test('a script of more than three lines stays folded', () => {
  expect(shouldUnfold([bash("cat > a.md <<'EOF'\none\ntwo\nEOF")])).toBe(false)
})

test('one very long line stays folded', () => {
  expect(shouldUnfold([bash(`echo ${'a'.repeat(200)}`)])).toBe(false)
})

test('one long command folds the whole group', () => {
  expect(shouldUnfold([bash('git status'), bash('a\nb\nc\nd')])).toBe(false)
})

test('a group without a shell command is left to the host', () => {
  expect(shouldUnfold([read])).toBe(false)
})
