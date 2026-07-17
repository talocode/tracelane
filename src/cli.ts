#!/usr/bin/env node
import {
  createRun,
  startSpan,
  endSpan,
  completeRun,
  getRun,
  listRuns,
  exportRun,
  getTraceLanePricing,
  getTraceLaneCapabilities,
  TRACELANE_VERSION,
} from './engine.js'

const cmd = process.argv[2]
const args = process.argv.slice(3)

function flag(name: string) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}

try {
  if (!cmd || cmd === 'help') {
    console.log(`tracelane ${TRACELANE_VERSION}
  tracelane pricing|capabilities
  tracelane run-create [--name x]
  tracelane span-start --run <id> --name tool.call [--kind tool]
  tracelane span-end --run <id> --span <id> [--status ok|error]
  tracelane run-complete --run <id>
  tracelane run-get --run <id>
  tracelane runs-list
  tracelane run-export --run <id>`)
    process.exit(0)
  }
  if (cmd === 'pricing') console.log(JSON.stringify(getTraceLanePricing(), null, 2))
  else if (cmd === 'capabilities') console.log(JSON.stringify(getTraceLaneCapabilities(), null, 2))
  else if (cmd === 'run-create') console.log(JSON.stringify(createRun({ name: flag('--name') }), null, 2))
  else if (cmd === 'span-start') {
    const run = flag('--run')!
    console.log(JSON.stringify(startSpan(run, { name: flag('--name') || 'span', kind: (flag('--kind') as any) || 'custom' }), null, 2))
  } else if (cmd === 'span-end') {
    console.log(JSON.stringify(endSpan(flag('--run')!, flag('--span')!, { status: (flag('--status') as any) || 'ok' }), null, 2))
  } else if (cmd === 'run-complete') console.log(JSON.stringify(completeRun(flag('--run')!), null, 2))
  else if (cmd === 'run-get') console.log(JSON.stringify(getRun(flag('--run')!), null, 2))
  else if (cmd === 'runs-list') console.log(JSON.stringify(listRuns(), null, 2))
  else if (cmd === 'run-export') console.log(JSON.stringify(exportRun(flag('--run')!), null, 2))
  else throw new Error(`unknown command: ${cmd}`)
} catch (e) {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
}
