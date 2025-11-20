/**
 * AURA SOLVE COMMAND - Generation 2
 * Uses Semantic Cortex for advanced NLP understanding
 * Executes Evolution Knowledge for complex tasks
 */

const chalk = require('chalk')
const ora = require('ora')
const inquirer = require('inquirer')
const SemanticCortex = require('../lib/semantic-cortex')
const EvolutionKnowledge = require('../lib/evolution-knowledge')
const { execSync } = require('child_process')

class SolveCommand {
  constructor() {
    this.cortex = new SemanticCortex()
    this.evolution = new EvolutionKnowledge()
  }

  async execute(query, options = {}) {
    console.log(chalk.cyan.bold('\n╔═══════════════════════════════════════╗'))
    console.log(chalk.cyan.bold('║   AURA GENERATION 2 - SOLVE MODE     ║'))
    console.log(chalk.cyan.bold('╚═══════════════════════════════════════╝\n'))

    // Process query through Semantic Cortex
    const spinner = ora('Processing query through Semantic Cortex...').start()

    const thought = await this.cortex.process(query)

    spinner.stop()

    // Display cortex analysis
    this.cortex.displayAnalysis(thought)

    // If confidence is low, ask for clarification
    if (thought.confidence < 0.5) {
      console.log(chalk.yellow('\n⚠ Low confidence. Suggesting similar commands...'))

      const suggestions = this.getSuggestions(thought.raw)
      if (suggestions.length > 0) {
        const { clarified } = await inquirer.prompt([
          {
            type: 'list',
            name: 'clarified',
            message: 'Did you mean:',
            choices: [...suggestions, 'None of the above']
          }
        ])

        if (clarified !== 'None of the above') {
          return this.execute(clarified, options)
        }
      }

      console.log(chalk.red('✗ Could not understand query. Try being more specific.'))
      return
    }

    // Execute based on intent
    await this.executeIntent(thought, options)
  }

  async executeIntent(thought, options) {
    const { intent, action, raw } = thought

    console.log(chalk.cyan(`\n━━━ EXECUTING: ${intent} ━━━\n`))

    switch (intent) {
      case 'TUNNEL_SETUP':
        await this.executeTunnelSetup(options)
        break

      case 'CLOUD_DEPLOY':
        await this.executeCloudDeploy(options)
        break

      case 'SELF_OPTIMIZE':
        await this.executeSelfOptimize(options)
        break

      case 'HARDWARE_SYNC':
        await this.executeHardwareSync(options)
        break

      case 'AGENT_CREATE':
        await this.executeAgentCreate(raw, options)
        break

      case 'QUANTUM_EXECUTE':
        await this.executeQuantumCircuit(raw, options)
        break

      case 'SWARM_START':
        await this.executeSwarmStart(options)
        break

      case 'SYSTEM_STATUS':
        await this.executeSystemStatus(options)
        break

      default:
        console.log(chalk.yellow(`Intent "${intent}" recognized but not yet implemented.`))
        console.log(chalk.gray(`Action: ${action}`))
    }
  }

  async executeTunnelSetup(options) {
    const plan = this.evolution.getExecutionPlan('quantum_tunneling')

    console.log(chalk.green.bold('🌐 QUANTUM TUNNELING SETUP\n'))
    console.log(chalk.gray(plan.description))

    // Check prerequisites
    console.log(chalk.yellow('\n✓ Prerequisites:'))
    plan.prerequisites.forEach((prereq, i) => {
      console.log(chalk.gray(`  ${i + 1}. ${prereq}`))
    })

    // Confirm execution
    if (!options.autoConfirm) {
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: 'Proceed with Ngrok tunnel setup?',
          default: true
        }
      ])

      if (!confirm) {
        console.log(chalk.yellow('✗ Cancelled by user'))
        return
      }
    }

    // Execute steps
    for (let i = 0; i < plan.steps.length; i++) {
      const step = plan.steps[i]
      console.log(chalk.cyan(`\nStep ${i + 1}/${plan.steps.length}: ${step.description}`))

      // Show risk
      const riskColor = step.risk === 'high' ? chalk.red : step.risk === 'medium' ? chalk.yellow : chalk.green
      console.log(riskColor(`Risk: ${step.risk.toUpperCase()}`))

      // Show command
      console.log(chalk.white(`Command: ${chalk.bold(step.command)}`))

      if (step.note) {
        console.log(chalk.magenta(`Note: ${step.note}`))
      }

      // Ask for confirmation on high-risk commands
      if (step.risk === 'high' && !options.autoConfirm) {
        const { proceed } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'proceed',
            message: 'Execute this command?',
            default: false
          }
        ])

        if (!proceed) {
          console.log(chalk.yellow('Skipped'))
          continue
        }
      }

      // Execute command
      try {
        const spinner = ora('Executing...').start()

        if (!options.dryRun) {
          // For ngrok command, run in background
          if (step.command.includes('ngrok http')) {
            console.log(chalk.yellow('\n⚠ Ngrok will run in the foreground. Press Ctrl+C to stop.'))
            console.log(chalk.cyan('To run in background, use: ngrok http 8000 &'))
            spinner.stop()
            return
          }

          const output = execSync(step.command, {
            encoding: 'utf-8',
            stdio: options.verbose ? 'inherit' : 'pipe'
          })

          spinner.succeed('Completed')

          if (output && !options.verbose) {
            console.log(chalk.gray(output.trim()))
          }
        } else {
          spinner.stop()
          console.log(chalk.yellow('[DRY RUN] Would execute: ' + step.command))
        }
      } catch (error) {
        spinner.fail('Failed')
        console.log(chalk.red(`Error: ${error.message}`))

        // Show troubleshooting
        if (plan.troubleshooting && plan.troubleshooting.length > 0) {
          console.log(chalk.yellow('\n💡 Troubleshooting:'))
          plan.troubleshooting.forEach(tip => {
            console.log(chalk.gray(`  Issue: ${tip.issue}`))
            console.log(chalk.cyan(`  Solution: ${tip.solution}\n`))
          })
        }

        return
      }
    }

    console.log(chalk.green.bold('\n✓ Tunnel setup complete!'))

    if (plan.verification) {
      console.log(chalk.blue('\n━━━ VERIFICATION ━━━'))
      console.log(chalk.gray(`Run: ${plan.verification.command}`))
      console.log(chalk.gray(`Expected: ${plan.verification.expectedOutput}`))
    }
  }

  async executeCloudDeploy(options) {
    const { provider } = await inquirer.prompt([
      {
        type: 'list',
        name: 'provider',
        message: 'Select cloud provider:',
        choices: ['Railway', 'Vercel', 'Cancel'],
        default: 'Railway'
      }
    ])

    if (provider === 'Cancel') {
      return
    }

    const providerKey = provider.toLowerCase()
    const plan = this.evolution.getExecutionPlan('cloud_migration', providerKey)

    if (plan.error) {
      console.log(chalk.red(`✗ ${plan.error}`))
      return
    }

    console.log(chalk.green.bold(`\n☁️ CLOUD DEPLOYMENT - ${provider.toUpperCase()}\n`))
    console.log(chalk.gray(plan.description))

    // Show environment variables needed
    if (plan.environmentVariables && plan.environmentVariables.length > 0) {
      console.log(chalk.yellow('\n⚠ Required Environment Variables:'))
      plan.environmentVariables.forEach(envVar => {
        console.log(chalk.gray(`  • ${envVar}`))
      })
    }

    // Execute steps (similar to tunnel setup)
    for (const step of plan.steps) {
      console.log(chalk.cyan(`\n${step.description}`))
      console.log(chalk.white(`Command: ${chalk.bold(step.command)}`))

      // Manual execution for now (to avoid breaking user's setup)
      console.log(chalk.yellow('Please execute this command manually'))
    }

    console.log(chalk.green.bold('\n✓ Deployment steps outlined. Execute manually or re-run with --auto flag'))
  }

  async executeSelfOptimize(options) {
    console.log(chalk.magenta.bold('\n🧠 AURA SELF-OPTIMIZATION\n'))
    console.log(chalk.gray('Upgrading Semantic Cortex and Evolution modules...'))

    const plan = this.evolution.getExecutionPlan('self_optimization')

    for (const step of plan.steps) {
      console.log(chalk.cyan(`\n• ${step.description}`))
      console.log(chalk.gray(`  ${step.command}`))
    }

    console.log(chalk.green.bold('\n✓ Self-optimization pathways ready'))
    console.log(chalk.yellow('Run these commands to complete the upgrade'))
  }

  async executeHardwareSync(options) {
    console.log(chalk.blue.bold('\n⚙️ HARDWARE METRICS SYNC\n'))

    try {
      // Try to get GPU metrics
      const spinner = ora('Querying NVIDIA GPU...').start()

      const gpuMetrics = execSync('nvidia-smi --query-gpu=temperature.gpu,utilization.gpu,memory.used --format=csv,noheader,nounits', {
        encoding: 'utf-8'
      })

      spinner.succeed('GPU Metrics Retrieved')
      const [temp, util, mem] = gpuMetrics.trim().split(',').map(v => parseFloat(v.trim()))

      console.log(chalk.cyan(`\nGPU Status:`))
      console.log(chalk.white(`  Temperature: ${temp}°C`))
      console.log(chalk.white(`  Utilization: ${util}%`))
      console.log(chalk.white(`  Memory Used: ${mem} MB`))

      // Calculate consciousness proxy
      const phi = Math.min(1.0, (util / 100) * 0.7 + (1 - temp / 100) * 0.3)
      console.log(chalk.magenta(`\nConsciousness (Φ): ${(phi * 100).toFixed(2)}%`))

    } catch (error) {
      console.log(chalk.yellow('⚠ NVIDIA GPU not detected or nvidia-smi not available'))
    }
  }

  async executeAgentCreate(raw, options) {
    console.log(chalk.yellow('Agent creation would be handled here'))
    console.log(chalk.gray(`Query: "${raw}"`))
  }

  async executeQuantumCircuit(raw, options) {
    console.log(chalk.yellow('Quantum circuit execution would be handled here'))
    console.log(chalk.gray(`Query: "${raw}"`))
  }

  async executeSwarmStart(options) {
    console.log(chalk.yellow('Swarm startup would be handled here'))
  }

  async executeSystemStatus(options) {
    console.log(chalk.cyan.bold('\n━━━ AURA SYSTEM STATUS ━━━\n'))

    const status = {
      cortex: 'Active (v2.0)',
      evolution: 'Loaded',
      memory: this.cortex.getMemoryContext(),
      domains: this.evolution.getAllDomains().length
    }

    console.log(chalk.green(`Semantic Cortex: ${status.cortex}`))
    console.log(chalk.green(`Evolution Knowledge: ${status.domains} domains loaded`))
    console.log(chalk.blue(`Short-term Memory: ${status.memory.entries} entries`))

    if (status.memory.entries > 0) {
      console.log(chalk.gray('\nRecent memory:'))
      status.memory.recent.forEach(m => {
        console.log(chalk.gray(`  → ${m.intent} (Φ: ${m.confidence}, ${m.age})`))
      })
    }
  }

  getSuggestions(input) {
    const keywords = input.toLowerCase().split(/\s+/)
    const suggestions = []

    if (keywords.some(k => ['tunnel', 'ngrok', 'expose', 'public'].includes(k))) {
      suggestions.push('Set up ngrok tunnel for local API')
    }

    if (keywords.some(k => ['deploy', 'cloud', 'production'].includes(k))) {
      suggestions.push('Deploy backend to cloud')
    }

    if (keywords.some(k => ['agent', 'create', 'spawn'].includes(k))) {
      suggestions.push('Create quantum agent')
    }

    return suggestions.slice(0, 3)
  }
}

module.exports = SolveCommand
