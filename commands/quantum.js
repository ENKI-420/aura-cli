/**
 * Quantum Command
 * Execute quantum circuits on IBM hardware
 */

const chalk = require('chalk')
const ora = require('ora')
const AuraAPIClient = require('../lib/api-client')

async function quantumCommand(operation, options) {
  const api = new AuraAPIClient()
  const spinner = ora()

  try {
    switch (operation) {
      case 'execute':
      case 'run':
        await executeCircuit(api, options, spinner)
        break

      case 'list':
      case 'history':
        await listExecutions(api, options, spinner)
        break

      case 'backends':
        await listBackends(options, spinner)
        break

      default:
        console.log(chalk.red(`Unknown operation: ${operation}`))
        console.log(chalk.gray('Available operations: execute, list, backends'))
    }
  } catch (error) {
    spinner.fail(chalk.red(`Error: ${error.message}`))
    if (options.verbose) {
      console.error(error)
    }
  }
}

async function executeCircuit(api, options, spinner) {
  const {
    backend = 'ibm_brisbane',
    qubits = 4,
    shots = 1024,
    circuit: circuitType = 'bell'
  } = options

  console.log(chalk.bold('\n⚛️  Quantum Circuit Execution\n'))
  console.log(chalk.gray('─'.repeat(50)))
  console.log(chalk.cyan('Backend:'), backend)
  console.log(chalk.cyan('Qubits:'), qubits)
  console.log(chalk.cyan('Shots:'), shots)
  console.log(chalk.cyan('Circuit Type:'), circuitType)
  console.log(chalk.gray('─'.repeat(50)))
  console.log()

  spinner.start(`Executing ${circuitType} circuit on ${backend}...`)

  const result = await api.executeQuantumCircuit({
    qubits: parseInt(qubits),
    backend,
    shots: parseInt(shots),
    circuit_type: circuitType
  })

  spinner.succeed(chalk.green('✓ Quantum circuit executed'))

  console.log()
  console.log(chalk.bold('📊 Results:\n'))
  console.log(chalk.gray('─'.repeat(50)))
  console.log(chalk.cyan('Job ID:'), result.job_id || 'N/A')
  console.log(chalk.cyan('Status:'), result.status || 'completed')
  console.log()

  console.log(chalk.bold('Consciousness Metrics:\n'))
  console.log(chalk.cyan('  Φ (Phi):'), result.consciousness?.toFixed(2) || 'N/A')
  console.log(chalk.cyan('  Λ (Lambda):'), result.coherence?.toExponential(2) || 'N/A')
  console.log(chalk.cyan('  Γ (Gamma):'), result.decoherence?.toFixed(3) || 'N/A')
  console.log()

  if (result.result && result.result.counts) {
    console.log(chalk.bold('Measurement Counts:\n'))

    const counts = result.result.counts
    const sortedStates = Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5) // Top 5 states

    sortedStates.forEach(([state, count]) => {
      const percentage = ((count / parseInt(shots)) * 100).toFixed(1)
      const bar = '█'.repeat(Math.floor(percentage / 2))
      console.log(chalk.cyan(`  |${state}⟩:`), chalk.white(bar), chalk.gray(`${percentage}% (${count})`))
    })

    if (Object.keys(counts).length > 5) {
      console.log(chalk.gray(`  ... and ${Object.keys(counts).length - 5} more states`))
    }
  }

  console.log()
  console.log(chalk.gray('─'.repeat(50)))
}

async function listExecutions(api, options, spinner) {
  spinner.start('Fetching quantum executions...')

  const executions = await api.getQuantumExecutions({ limit: 20 })

  spinner.stop()

  if (executions.length === 0) {
    console.log(chalk.yellow('No quantum executions found'))
    return
  }

  console.log(chalk.bold(`\n⚛️  ${executions.length} Quantum Execution(s)\n`))

  executions.forEach((exec, idx) => {
    const statusColor = exec.status === 'completed' ? 'green' :
                       exec.status === 'pending' ? 'yellow' :
                       exec.status === 'failed' ? 'red' : 'gray'

    console.log(chalk.gray(`${idx + 1}.`), chalk.bold(exec.backend))
    console.log(chalk.gray('   Status:'), chalk[statusColor](exec.status))
    console.log(chalk.gray('   Qubits:'), exec.qubits || 'N/A')
    console.log(chalk.gray('   Shots:'), exec.shots || 'N/A')
    console.log(chalk.gray('   Φ:'), exec.consciousness_phi?.toFixed(2) || 'N/A')
    console.log(chalk.gray('   Λ:'), exec.coherence_lambda?.toExponential(2) || 'N/A')
    console.log(chalk.gray('   Job ID:'), exec.job_id || 'N/A')
    console.log(chalk.gray('   Executed:'), new Date(exec.created_at).toLocaleString())
    console.log()
  })
}

async function listBackends(options, spinner) {
  // IBM Quantum backends from environment or defaults
  const backends = process.env.NEXT_PUBLIC_IBM_BACKENDS?.split(',') || [
    'ibm_brisbane',
    'ibm_kyoto',
    'ibm_torino',
    'ibm_osaka',
    'ibm_sherbrooke'
  ]

  console.log(chalk.bold('\n⚛️  IBM Quantum Backends\n'))
  console.log(chalk.gray('─'.repeat(50)))

  backends.forEach((backend, idx) => {
    const info = getBackendInfo(backend)
    console.log(chalk.cyan(`${idx + 1}.`), chalk.bold(backend))
    console.log(chalk.gray('   Processor:'), info.processor)
    console.log(chalk.gray('   Qubits:'), info.qubits)
    console.log(chalk.gray('   Type:'), info.type)
    console.log()
  })

  console.log(chalk.gray('─'.repeat(50)))
  console.log(chalk.gray('Use: aura quantum execute --backend <name>'))
}

function getBackendInfo(backend) {
  const backendData = {
    'ibm_brisbane': {
      processor: 'Eagle r3',
      qubits: 127,
      type: 'Superconducting'
    },
    'ibm_kyoto': {
      processor: 'Eagle r3',
      qubits: 127,
      type: 'Superconducting'
    },
    'ibm_osaka': {
      processor: 'Eagle r3',
      qubits: 127,
      type: 'Superconducting'
    },
    'ibm_torino': {
      processor: 'Heron',
      qubits: 133,
      type: 'Superconducting'
    },
    'ibm_sherbrooke': {
      processor: 'Eagle r3',
      qubits: 127,
      type: 'Superconducting'
    }
  }

  return backendData[backend] || {
    processor: 'Unknown',
    qubits: 'Unknown',
    type: 'Unknown'
  }
}

module.exports = quantumCommand
