import { expect, test } from 'claude-code/testing'

const mount = (component: 'Ask' | 'ToolUse', command: string) =>
  ({
    plugin: 'shell-highlight',
    surface: 'terminal',
    component,
    props: { tool: 'Bash', input: { command }, tool_use_id: 't1' },
  }) as never

for (const component of ['Ask', 'ToolUse'] as const) {
  test(`${component} draws the command as shfmt lays it out`, async ($, on) => {
    on('process.run', () => ({ value: { exitCode: 0, stdout: 'if true; then\n  ls\nfi\n', stderr: '' } }) as never)
    const ui = await $.ui.mount(mount(component, 'if true; then ls; fi'))
    expect((await ui.find({ type: 'Code' }))?.props.source).toBe('if true; then\n  ls\nfi')
    await ui.unmount()
  })
}

test('a command shfmt cannot parse is drawn as written', async ($, on) => {
  on('process.run', () => ({ value: { exitCode: 1, stdout: '', stderr: 'unclosed quote' } }) as never)
  const ui = await $.ui.mount(mount('Ask', 'echo "half'))
  expect((await ui.find({ type: 'Code' }))?.props.source).toBe('echo "half')
  await ui.unmount()
})

test('a machine without shfmt draws the command as written', async ($, on) => {
  on('process.run', () => {
    throw new Error('shfmt: command not found')
  })
  const ui = await $.ui.mount(mount('Ask', 'ls  -la'))
  expect((await ui.find({ type: 'Code' }))?.props.source).toBe('ls  -la')
  await ui.unmount()
})
