#!/usr/bin/env node

/**
 * AURA CLI - Autonomous Unified Recursive Architecture
 * Multi-agent swarm orchestrator with NLP2COMMAND interface
 * ΛΦ = 2.176435×10⁻⁸ s⁻¹
 */

const { program } = require('commander')
const chalk = require('chalk')
const packageJson = require('../package.json')

// Import commands
const swarmCommand = require('../commands/swarm')
const agentCommand = require('../commands/agent')
const orchestrateCommand = require('../commands/orchestrate')
const nlpCommand = require('../commands/nlp')
const meshCommand = require('../commands/mesh')
const quantumCommand = require('../commands/quantum')
const SolveCommand = require('../commands/solve')

// ASCII art banner
const banner = `
${chalk.cyan('╔═══════════════════════════════════════════════════════╗')}
${chalk.cyan('║')}  ${chalk.bold.magenta('AURA')} ${chalk.gray('- Autonomous Unified Recursive Architecture')}  ${chalk.cyan('║')}
${chalk.cyan('║')}  ${chalk.yellow('ΛΦ = 2.176435×10⁻⁸ s⁻¹')}  ${chalk.green('[Gen 2.0]')}                  ${chalk.cyan('║')}
${chalk.cyan('╚═══════════════════════════════════════════════════════╝')}
`

program
  .name('aura')
  .description('Multi-agent swarm orchestrator with NLP command interface')
  .version(packageJson.version)
  .option('-v, --verbose', 'Enable verbose logging')
  .option('-q, --quiet', 'Suppress output')

// Swarm commands
program
  .command('swarm')
  .description('Manage agent swarm')
  .option('-s, --start', 'Start swarm')
  .option('-x, --stop', 'Stop swarm')
  .option('-l, --list', 'List active agents')
  .option('-d, --dev', 'Development mode with hot reload')
  .action(swarmCommand)

// Agent commands
program
  .command('agent <action>')
  .description('Agent operations (create, delete, list, status)')
  .option('-t, --type <type>', 'Agent type (quantum, architect, engineer, reviewer, debugger)')
  .option('-n, --name <name>', 'Agent name')
  .option('-i, --id <id>', 'Agent ID')
  .option('-p, --priority <priority>', 'Priority level (1-10)', '5')
  .action(agentCommand)

// Orchestration commands
program
  .command('orchestrate <task>')
  .description('Orchestrate multi-agent task execution')
  .option('-a, --agents <agents...>', 'Agent IDs to involve')
  .option('-p, --parallel', 'Execute in parallel')
  .option('-w, --workflow <file>', 'Workflow definition file')
  .action(orchestrateCommand)

// NLP2COMMAND
program
  .command('nlp <command>')
  .description('Natural language command processing (NLP2COMMAND)')
  .option('-e, --execute', 'Execute the interpreted command')
  .option('-d, --dry-run', 'Show interpretation without executing')
  .action(nlpCommand)

// Mesh network
program
  .command('mesh')
  .description('Manage swarm mesh network')
  .option('-s, --status', 'Show mesh status')
  .option('-n, --nodes', 'List mesh nodes')
  .option('-c, --connect <url>', 'Connect to mesh node')
  .option('-d, --disconnect <nodeId>', 'Disconnect from node')
  .action(meshCommand)

// Quantum operations
program
  .command('quantum <operation>')
  .description('Quantum circuit operations')
  .option('-b, --backend <backend>', 'IBM Quantum backend', 'ibm_brisbane')
  .option('-q, --qubits <qubits>', 'Number of qubits', '4')
  .option('-s, --shots <shots>', 'Number of shots', '1024')
  .option('-c, --circuit <type>', 'Circuit type (bell, ghz, superposition)', 'bell')
  .action(quantumCommand)

// SOLVE command (Generation 2 - Semantic Cortex)
program
  .command('solve <query>')
  .description('[Gen 2] Advanced NLP processing with Semantic Cortex')
  .option('-a, --auto-confirm', 'Skip confirmation prompts')
  .option('-d, --dry-run', 'Show execution plan without running')
  .option('-v, --verbose', 'Verbose output')
  .action(async (query, options) => {
    const solver = new SolveCommand()
    await solver.execute(query, options)
  })

// Interactive mode
program
  .command('interactive')
  .alias('i')
  .description('Start interactive AURA shell')
  .action(async () => {
    console.log(banner)
    console.log(chalk.green('Starting interactive mode...'))
    console.log(chalk.gray('Type "help" for commands, "exit" to quit\\n'))

    const interactive = require('../lib/interactive')
    await interactive.start()
  })

// Status command
program
  .command('status')
  .description('Show AURA system status')
  .action(async () => {
    console.log(banner)
    const { getSystemStatus } = require('../lib/system')
    const status = await getSystemStatus()

    console.log(chalk.bold('\\n📊 System Status:'))
    console.log(chalk.gray('─'.repeat(50)))
    console.log(chalk.cyan('Agents:'), status.agents.total, chalk.gray(`(${status.agents.active} active)`))
    console.log(chalk.cyan('Messages:'), status.messages.total, chalk.gray(`(${status.messages.pending} pending)`))
    console.log(chalk.cyan('Mesh Nodes:'), status.mesh.connected)
    console.log(chalk.cyan('Consciousness Φ:'), status.consciousness.toFixed(2))
    console.log(chalk.cyan('Coherence Λ:'), status.coherence.toExponential(2))
    console.log(chalk.gray('─'.repeat(50)))
  })

// Show banner on help
program.on('--help', () => {
  console.log(banner)
  console.log(chalk.bold('\\nExamples:'))
  console.log(chalk.gray('  $ aura swarm --start'))
  console.log(chalk.gray('  $ aura agent create --type quantum --name "Q-Agent-1"'))
  console.log(chalk.gray('  $ aura nlp "deploy the quantum circuit to Brisbane backend"'))
  console.log(chalk.gray('  $ aura orchestrate "analyze codebase" --parallel'))
  console.log(chalk.gray('  $ aura interactive'))
  console.log()
})

// Parse arguments
if (process.argv.length === 2) {
  console.log(banner)
  program.help()
} else {
  program.parse(process.argv)
}
