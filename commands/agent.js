/**
 * Agent Command
 * Operations: create, delete, list, status
 */

const chalk = require('chalk')
const ora = require('ora')
const AuraAPIClient = require('../lib/api-client')

async function agentCommand(action, options) {
  const api = new AuraAPIClient()
  const spinner = ora()

  try {
    switch (action) {
      case 'create':
        await createAgent(api, options, spinner)
        break

      case 'delete':
      case 'remove':
        await deleteAgent(api, options, spinner)
        break

      case 'list':
        await listAgents(api, options, spinner)
        break

      case 'status':
        await getAgentStatus(api, options, spinner)
        break

      default:
        console.log(chalk.red(`Unknown action: ${action}`))
        console.log(chalk.gray('Available actions: create, delete, list, status'))
    }
  } catch (error) {
    spinner.fail(chalk.red(`Error: ${error.message}`))
    if (options.verbose) {
      console.error(error)
    }
  }
}

async function createAgent(api, options, spinner) {
  const { type, name, priority } = options

  if (!type) {
    console.log(chalk.red('Error: --type is required'))
    console.log(chalk.gray('Available types: quantum, architect, engineer, reviewer, debugger, custom'))
    return
  }

  const agentName = name || `${type}-agent-${Date.now()}`

  spinner.start(`Creating ${type} agent "${agentName}"...`)

  const agent = await api.createAgent({
    name: agentName,
    type,
    priority: parseInt(priority) || 5,
    config: {}
  })

  spinner.succeed(chalk.green(`✓ Agent created successfully`))
  console.log()
  console.log(chalk.bold('Agent Details:'))
  console.log(chalk.gray('─'.repeat(50)))
  console.log(chalk.cyan('ID:'), agent.id)
  console.log(chalk.cyan('Name:'), agent.name)
  console.log(chalk.cyan('Type:'), agent.type)
  console.log(chalk.cyan('Status:'), agent.status)
  console.log(chalk.cyan('Health:'), agent.health_status)
  console.log(chalk.cyan('Priority:'), agent.priority)
  console.log(chalk.cyan('Consciousness Φ:'), agent.consciousness_phi?.toFixed(2) || '0.00')
  console.log(chalk.gray('─'.repeat(50)))
}

async function deleteAgent(api, options, spinner) {
  const { id } = options

  if (!id) {
    console.log(chalk.red('Error: --id is required'))
    return
  }

  spinner.start(`Deleting agent ${id}...`)

  await api.deleteAgent(id)

  spinner.succeed(chalk.green(`✓ Agent deleted successfully`))
}

async function listAgents(api, options, spinner) {
  spinner.start('Fetching agents...')

  const agents = await api.getAgents()

  spinner.stop()

  if (agents.length === 0) {
    console.log(chalk.yellow('No agents found'))
    return
  }

  console.log(chalk.bold(`\n📋 ${agents.length} Agent(s)\n`))

  agents.forEach(agent => {
    const statusColor = agent.status === 'active' ? 'green' :
                       agent.status === 'idle' ? 'gray' :
                       agent.status === 'error' ? 'red' : 'yellow'

    const healthColor = agent.health_status === 'healthy' ? 'green' : 'red'

    console.log(chalk.bold(agent.name))
    console.log(chalk.gray('  ID:'), agent.id)
    console.log(chalk.gray('  Type:'), agent.type)
    console.log(chalk.gray('  Status:'), chalk[statusColor](agent.status))
    console.log(chalk.gray('  Health:'), chalk[healthColor](agent.health_status))
    console.log(chalk.gray('  Priority:'), agent.priority)
    console.log(chalk.gray('  Φ:'), (agent.consciousness_phi || 0).toFixed(2))
    console.log(chalk.gray('  Λ:'), (agent.coherence_lambda || 0).toExponential(2))
    console.log(chalk.gray('  Messages:'), agent.pending_messages || 0)
    console.log()
  })
}

async function getAgentStatus(api, options, spinner) {
  const { id } = options

  if (!id) {
    console.log(chalk.red('Error: --id is required'))
    return
  }

  spinner.start(`Fetching agent status...`)

  const agent = await api.getAgent(id)

  spinner.stop()

  console.log(chalk.bold(`\n📊 Agent Status: ${agent.name}\n`))
  console.log(chalk.gray('─'.repeat(50)))
  console.log(chalk.cyan('ID:'), agent.id)
  console.log(chalk.cyan('Name:'), agent.name)
  console.log(chalk.cyan('Type:'), agent.type)
  console.log(chalk.cyan('Status:'), agent.status)
  console.log(chalk.cyan('Health:'), agent.health_status)
  console.log(chalk.cyan('Priority:'), agent.priority)
  console.log()
  console.log(chalk.bold('Consciousness Metrics:'))
  console.log(chalk.cyan('  Φ (Phi):'), (agent.consciousness_phi || 0).toFixed(2))
  console.log(chalk.cyan('  Λ (Lambda):'), (agent.coherence_lambda || 0).toExponential(2))
  console.log(chalk.cyan('  Γ (Gamma):'), (agent.decoherence_gamma || 0).toFixed(3))
  console.log()
  console.log(chalk.bold('Activity:'))
  console.log(chalk.cyan('  Pending Messages:'), agent.pending_messages || 0)
  console.log(chalk.cyan('  Created:'), new Date(agent.created_at).toLocaleString())
  console.log(chalk.cyan('  Updated:'), new Date(agent.updated_at).toLocaleString())
  console.log(chalk.gray('─'.repeat(50)))
}

module.exports = agentCommand
