/**
 * Interactive AURA Shell
 * REPL mode for AURA CLI with NLP2COMMAND
 */

const inquirer = require('inquirer')
const chalk = require('chalk')
const NLP2Command = require('./nlp2command')
const AuraAPIClient = require('./api-client')

// Import command handlers
const agentCommand = require('../commands/agent')
const nlpCommand = require('../commands/nlp')
const meshCommand = require('../commands/mesh')
const quantumCommand = require('../commands/quantum')

const nlp = new NLP2Command()
const api = new AuraAPIClient()

const history = []

async function start() {
  console.log(chalk.bold.magenta('\n🌟 AURA Interactive Shell'))
  console.log(chalk.gray('Natural language interface for multi-agent orchestration'))
  console.log(chalk.gray('Type "help" for commands, "exit" to quit\n'))

  // Handle Ctrl+C gracefully
  let isExiting = false
  process.on('SIGINT', () => {
    if (!isExiting) {
      isExiting = true
      console.log(chalk.yellow('\nGoodbye!'))
      process.exit(0)
    }
  })

  while (true) {
    try {
      const { command } = await inquirer.prompt([{
        type: 'input',
        name: 'command',
        message: chalk.cyan('aura>'),
        prefix: ''
      }])

      const trimmed = command.trim()

      // Handle empty input
      if (!trimmed) continue

      // Add to history
      history.push(trimmed)

      // Handle special commands
      if (trimmed === 'exit' || trimmed === 'quit') {
        console.log(chalk.yellow('Goodbye!'))
        process.exit(0)
      }

      if (trimmed === 'help' || trimmed === '?') {
        showHelp()
        continue
      }

      if (trimmed === 'history') {
        showHistory()
        continue
      }

      if (trimmed === 'clear') {
        console.clear()
        continue
      }

      if (trimmed === 'status') {
        await showStatus()
        continue
      }

      // Parse and execute natural language command
      await executeNaturalLanguage(trimmed)

    } catch (error) {
      if (error.isTtyError) {
        console.log(chalk.red('Interactive mode not supported in this environment'))
        break
      } else if (error.code === 'ERR_USE_AFTER_CLOSE') {
        // Readline was closed (Ctrl+C or Ctrl+D)
        console.log(chalk.yellow('\nGoodbye!'))
        process.exit(0)
      } else {
        console.error(chalk.red(`Error: ${error.message}`))
      }
    }
  }
}

async function executeNaturalLanguage(input) {
  try {
    const parsed = nlp.parse(input)

    console.log(chalk.gray(`→ ${nlp.toNatural(parsed)}`))

    if (parsed.action === 'unknown') {
      console.log(chalk.yellow('⚠️  Could not understand command'))
      if (parsed.suggestions.length > 0) {
        console.log(chalk.bold('Did you mean:'))
        parsed.suggestions.forEach(s => console.log(chalk.gray('  •'), s))
      }
      return
    }

    // Execute the command
    const { params } = parsed

    switch (parsed.action) {
      case 'agent.create':
        await agentCommand('create', {
          type: params.type,
          name: params.name,
          priority: 5
        })
        break

      case 'agent.list':
        await agentCommand('list', {})
        break

      case 'agent.delete':
        await agentCommand('delete', { id: params.identifier })
        break

      case 'agent.status':
        await agentCommand('status', { id: params.identifier })
        break

      case 'quantum.execute':
        await quantumCommand('execute', {
          backend: params.backend,
          qubits: params.qubits,
          shots: 1024,
          circuit: 'bell'
        })
        break

      case 'system.status':
        await showStatus()
        break

      case 'mesh.status':
        await meshCommand({ status: true })
        break

      default:
        console.log(chalk.yellow(`Action '${parsed.action}' not yet implemented in interactive mode`))
    }

  } catch (error) {
    console.error(chalk.red(`Execution failed: ${error.message}`))
  }

  console.log() // Empty line for readability
}

function showHelp() {
  console.log(chalk.bold('\n📖 AURA Interactive Help\n'))
  console.log(chalk.bold('Special Commands:'))
  console.log(chalk.cyan('  help, ?'), chalk.gray('- Show this help'))
  console.log(chalk.cyan('  exit, quit'), chalk.gray('- Exit interactive mode'))
  console.log(chalk.cyan('  history'), chalk.gray('- Show command history'))
  console.log(chalk.cyan('  clear'), chalk.gray('- Clear screen'))
  console.log(chalk.cyan('  status'), chalk.gray('- Show system status'))
  console.log()

  console.log(chalk.bold('Natural Language Examples:'))
  console.log(chalk.gray('  • create quantum agent'))
  console.log(chalk.gray('  • list all agents'))
  console.log(chalk.gray('  • execute circuit on brisbane'))
  console.log(chalk.gray('  • orchestrate analyze codebase'))
  console.log(chalk.gray('  • send test message to agent-123'))
  console.log(chalk.gray('  • show system status'))
  console.log(chalk.gray('  • measure consciousness'))
  console.log()

  console.log(chalk.bold('Agent Types:'))
  console.log(chalk.gray('  quantum, architect, engineer, reviewer, debugger, custom'))
  console.log()

  console.log(chalk.bold('IBM Quantum Backends:'))
  console.log(chalk.gray('  ibm_brisbane (127q), ibm_kyoto (127q), ibm_torino (133q)'))
  console.log()
}

function showHistory() {
  if (history.length === 0) {
    console.log(chalk.yellow('No command history'))
    return
  }

  console.log(chalk.bold('\n📜 Command History\n'))
  history.forEach((cmd, idx) => {
    console.log(chalk.gray(`${idx + 1}.`), chalk.white(cmd))
  })
  console.log()
}

async function showStatus() {
  try {
    const status = await api.getSystemStatus()

    console.log(chalk.bold('\n📊 System Status\n'))
    console.log(chalk.gray('─'.repeat(50)))
    console.log(chalk.cyan('Agents:'), status.agents.total, chalk.gray(`(${status.agents.active} active)`))
    console.log(chalk.cyan('Health:'), `${status.agents.healthPercent.toFixed(1)}%`)
    console.log(chalk.cyan('Consciousness Φ:'), status.consciousness.toFixed(2))
    console.log(chalk.cyan('Coherence Λ:'), status.coherence.toExponential(2))
    console.log(chalk.gray('─'.repeat(50)))
  } catch (error) {
    console.error(chalk.red(`Failed to fetch status: ${error.message}`))
  }
}

module.exports = { start }
