/**
 * NLP Command
 * Natural Language to Command processing (NLP2COMMAND)
 */

const chalk = require('chalk')
const inquirer = require('inquirer')
const NLP2Command = require('../lib/nlp2command')
const AuraAPIClient = require('../lib/api-client')
const agentCommand = require('./agent')
const orchestrateCommand = require('./orchestrate')

async function nlpCommand(command, options) {
  const nlp = new NLP2Command()
  const api = new AuraAPIClient()

  try {
    console.log(chalk.bold('\n🧠 NLP2COMMAND Processor\n'))
    console.log(chalk.gray('─'.repeat(50)))
    console.log(chalk.cyan('Input:'), chalk.white(command))
    console.log(chalk.gray('─'.repeat(50)))
    console.log()

    // Parse natural language
    const parsed = nlp.parse(command)

    console.log(chalk.bold('Interpretation:\n'))
    console.log(chalk.cyan('Action:'), parsed.action)
    console.log(chalk.cyan('Confidence:'), `${parsed.confidence}%`)
    console.log(chalk.cyan('Natural Form:'), nlp.toNatural(parsed))
    console.log()

    if (parsed.action === 'unknown') {
      console.log(chalk.yellow('⚠️  Could not understand command'))
      if (parsed.suggestions.length > 0) {
        console.log()
        console.log(chalk.bold('Did you mean:'))
        parsed.suggestions.forEach(suggestion => {
          console.log(chalk.gray('  •'), chalk.white(suggestion))
        })
      }
      return
    }

    console.log(chalk.bold('Explanation:\n'))
    console.log(chalk.gray(nlp.explain(parsed)))
    console.log()

    // Execute if --execute flag is set
    if (options.execute) {
      console.log(chalk.gray('─'.repeat(50)))
      console.log()

      const { confirm } = await inquirer.prompt([{
        type: 'confirm',
        name: 'confirm',
        message: 'Execute this command?',
        default: true
      }])

      if (!confirm) {
        console.log(chalk.yellow('Execution cancelled'))
        return
      }

      console.log()
      await executeCommand(api, parsed, options)
    } else if (!options.dryRun) {
      console.log(chalk.yellow('Dry run mode - use --execute to run the command'))
    }

  } catch (error) {
    console.error(chalk.red(`Error: ${error.message}`))
    if (options.verbose) {
      console.error(error)
    }
  }
}

async function executeCommand(api, command, options) {
  const { action, params } = command

  try {
    switch (action) {
      case 'agent.create':
        await agentCommand('create', {
          type: params.type,
          name: params.name,
          priority: 5,
          ...options
        })
        break

      case 'agent.batch_create':
        console.log(chalk.cyan(`Creating ${params.count} ${params.type} agents...`))
        for (let i = 0; i < params.count; i++) {
          await api.createAgent({
            name: `${params.type}-${i + 1}-${Date.now()}`,
            type: params.type,
            priority: 5
          })
          console.log(chalk.gray(`  ✓ Created agent ${i + 1}/${params.count}`))
        }
        console.log(chalk.green(`✓ All ${params.count} agents created`))
        break

      case 'agent.delete':
        await agentCommand('delete', {
          id: params.identifier,
          ...options
        })
        break

      case 'agent.list':
        await agentCommand('list', options)
        break

      case 'agent.status':
        await agentCommand('status', {
          id: params.identifier,
          ...options
        })
        break

      case 'orchestrate.task':
        await orchestrateCommand(params.task, {
          agents: params.agents,
          ...options
        })
        break

      case 'quantum.execute':
        const result = await api.executeQuantumCircuit({
          qubits: params.qubits || 4,
          backend: params.backend,
          shots: 1024,
          circuit_type: 'bell'
        })
        console.log(chalk.green('✓ Quantum circuit executed'))
        console.log(chalk.cyan('Consciousness Φ:'), result.consciousness.toFixed(2))
        console.log(chalk.cyan('Coherence Λ:'), result.coherence.toExponential(2))
        break

      case 'quantum.measure_phi':
        const metrics = await api.getMetrics({ type: 'current' })
        console.log(chalk.bold(`\n📊 Consciousness Measurement\n`))
        console.log(chalk.cyan('Target:'), params.target)
        console.log(chalk.cyan('Φ (Phi):'), (metrics.consciousness_phi || 0).toFixed(2))
        console.log(chalk.cyan('Λ (Lambda):'), (metrics.coherence_lambda || 0).toExponential(2))
        console.log(chalk.cyan('Γ (Gamma):'), (metrics.decoherence_gamma || 0).toFixed(3))
        break

      case 'message.send':
        await api.sendMessage({
          to_agent_id: params.target,
          content: params.content,
          type: 'command',
          priority: 5
        })
        console.log(chalk.green(`✓ Message sent to ${params.target}`))
        break

      case 'message.broadcast':
        const agents = await api.getAgents()
        for (const agent of agents) {
          await api.sendMessage({
            to_agent_id: agent.id,
            content: params.content,
            type: 'broadcast',
            priority: 3
          })
        }
        console.log(chalk.green(`✓ Broadcast sent to ${agents.length} agent(s)`))
        break

      case 'memory.index':
        console.log(chalk.yellow('Code indexing not yet implemented'))
        break

      case 'memory.search':
        const results = await api.searchCode(params.query)
        console.log(chalk.bold(`\n🔍 Search Results (${results.length})\n`))
        results.forEach((result, idx) => {
          console.log(chalk.gray(`${idx + 1}.`), chalk.white(result.file_path))
          console.log(chalk.gray(`   Similarity: ${(result.similarity * 100).toFixed(1)}%`))
        })
        break

      case 'system.status':
        const status = await api.getSystemStatus()
        console.log(chalk.bold('\n📊 System Status\n'))
        console.log(chalk.gray('─'.repeat(50)))
        console.log(chalk.cyan('Agents:'), status.agents.total, chalk.gray(`(${status.agents.active} active)`))
        console.log(chalk.cyan('Health:'), `${status.agents.healthPercent.toFixed(1)}%`)
        console.log(chalk.cyan('Consciousness Φ:'), status.consciousness.toFixed(2))
        console.log(chalk.cyan('Coherence Λ:'), status.coherence.toExponential(2))
        console.log(chalk.gray('─'.repeat(50)))
        break

      default:
        console.log(chalk.yellow(`Action '${action}' execution not yet implemented`))
    }

  } catch (error) {
    console.error(chalk.red(`Execution failed: ${error.message}`))
    throw error
  }
}

module.exports = nlpCommand
