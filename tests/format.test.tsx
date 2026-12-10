import { expect, test } from 'claude-code/testing'

const mount = (component: 'Ask' | 'ToolUse', command: string) =>
  ({
    plugin: 'shell-highlight',
    surface: 'terminal',
    component,
    props: { tool: 'Bash', input: { command }, tool_use_id: 't1' },
  }) as never

const reformatting = () => ({ value: { exitCode: 0, stdout: 'if true; then\n  ls\nfi\n', stderr: '' } }) as never

test('the transcript draws the command as shfmt lays it out', async ($, on) => {
  on('process.run', reformatting)
  const ui = await $.ui.mount(mount('ToolUse', 'if true; then ls; fi'))
  expect((await ui.find({ type: 'Code' }))?.props.source).toBe('if true; then\n  ls\nfi')
  await ui.unmount()
})

test('the permission prompt draws the command exactly as written', async ($, on) => {
  on('process.run', reformatting)
  const ui = await $.ui.mount(mount('Ask', 'if true; then ls; fi'))
  expect((await ui.find({ type: 'Code' }))?.props.source).toBe('if true; then ls; fi')
  await ui.unmount()
})

test('a command shfmt cannot parse is drawn as written', async ($, on) => {
  on('process.run', () => ({ value: { exitCode: 1, stdout: '', stderr: 'unclosed quote' } }) as never)
  const ui = await $.ui.mount(mount('ToolUse', 'echo "half'))
  expect((await ui.find({ type: 'Code' }))?.props.source).toBe('echo "half')
  await ui.unmount()
})

test('a machine without shfmt draws the command as written', async ($, on) => {
  on('process.run', () => {
    throw new Error('shfmt: command not found')
  })
  const ui = await $.ui.mount(mount('ToolUse', 'ls  -la'))
  expect((await ui.find({ type: 'Code' }))?.props.source).toBe('ls  -la')
  await ui.unmount()
})
