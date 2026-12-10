import { expect, test } from 'claude-code/testing'

const ask = (tool: string, input: unknown) =>
  ({ plugin: 'shell-highlight', surface: 'terminal', component: 'Ask', props: { tool, input, tool_use_id: 't1' } }) as never

test('a Bash permission prompt draws its command as highlighted code', async $ => {
  const ui = await $.ui.mount(ask('Bash', { command: 'cd docs && rm -f out.html' }))
  const code = await ui.find({ type: 'Code' })
  expect(code).toBeDefined()
  await ui.unmount()
})

test('a prompt for another tool is left to the host', async $ => {
  const ui = await $.ui.mount(ask('Read', { file_path: '/tmp/a' }))
  expect(await ui.find({ type: 'Code' })).toBeUndefined()
  await ui.unmount()
})
