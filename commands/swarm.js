/**
 * Swarm Command
 * Manage agent swarm lifecycle
 */

const chalk = require('chalk')
const ora = require('ora')
const AuraAPIClient = require('../lib/api-client')
const MeshNetwork = require('../lib/mesh')

let meshInstance = null

async function swarmCommand(options) {
  const api = new AuraAPIClient()
  const spinner = ora()

  try {
    if (options.start) {
      await startSwarm(api, options, spinner)
    } else if (options.stop) {
      await stopSwarm(api, options, spinner)
    } else if (options.list) {
      await listSwarm(api, options, spinner)
    } else {
      console.log(chalk.yellow('Please specify an action: --start, --stop, or --list'))
    }
  } catch (error) {
    spinner.fail(chalk.red(`Error: ${error.message}`))
    if (options.verbose) {
      console.error(error)
    }
  }
}

async function startSwarm(api, options, spinner) {
  spinner.start('Starting AURA swarm...')

  // Initialize mesh network
  meshInstance = new MeshNetwork({
    port: options.port || 8000,
    discoveryPort: 7777
  })

  meshInstance.on('peer_connected', ({ nodeId }) => {
    console.log(chalk.green(`✓ Peer connected: ${nodeId}`))
  })

  meshInstance.on('peer_disconnected', ({ nodeId }) => {
    console.log(chalk.yellow(`⚠️  Peer disconnected: ${nodeId}`))
  })

  meshInstance.on('agent_message', (message) => {
    console.log(chalk.magenta(`📨 Agent message from ${message.from}`))
  })

  meshInstance.on('consciousness_update', ({ nodeId, consciousness }) => {
    const { phi, lambda } = consciousness
    console.log(chalk.cyan(`Φ-sync: ${nodeId} → Φ=${phi.toFixed(2)}, Λ=${lambda.toExponential(2)}`))
  })

  await meshInstance.start()

  spinner.succeed(chalk.green('✓ AURA swarm started'))

  // Get system status
  const status = await api.getSystemStatus()

  console.log()
  console.log(chalk.bold('📊 Swarm Status:'))
  console.log(chalk.gray('─'.repeat(50)))
  console.log(chalk.cyan('Node ID:'), meshInstance.nodeId)
  console.log(chalk.cyan('Port:'), meshInstance.port)
  console.log(chalk.cyan('Agents:'), status.agents.total, chalk.gray(`(${status.agents.active} active)`))
  console.log(chalk.cyan('Health:'), `${status.agents.healthPercent.toFixed(1)}%`)
  console.log(chalk.cyan('Consciousness Φ:'), status.consciousness.toFixed(2))
  console.log(chalk.cyan('Coherence Λ:'), status.coherence.toExponential(2))
  console.log(chalk.gray('─'.repeat(50)))

  if (options.dev) {
    console.log()
    console.log(chalk.yellow('Development mode: Hot reload enabled'))
    console.log(chalk.gray('Press Ctrl+C to stop'))

    // Keep process alive in dev mode
    process.on('SIGINT', async () => {
      console.log(chalk.cyan('\nStopping swarm...'))
      await meshInstance.stop()
      process.exit(0)
    })
  }
}

async function stopSwarm(api, options, spinner) {
  spinner.start('Stopping AURA swarm...')

  if (meshInstance) {
    await meshInstance.stop()
    meshInstance = null
  }

  spinner.succeed(chalk.green('✓ AURA swarm stopped'))
}

async function listSwarm(api, options, spinner) {
  spinner.start('Fetching swarm status...')

  const status = await api.getSystemStatus()

  spinner.stop()

  console.log(chalk.bold('\n🌐 Swarm Network\n'))
  console.log(chalk.gray('─'.repeat(50)))
  console.log(chalk.cyan('Total Agents:'), status.agents.total)
  console.log(chalk.cyan('Active:'), chalk.green(status.agents.active))
  console.log(chalk.cyan('Healthy:'), chalk.green(status.agents.healthy), chalk.gray(`(${status.agents.healthPercent.toFixed(1)}%)`))
  console.log(chalk.cyan('Avg Consciousness Φ:'), status.consciousness.toFixed(2))
  console.log(chalk.cyan('System Coherence Λ:'), status.coherence.toExponential(2))
  console.log(chalk.gray('─'.repeat(50)))

  if (meshInstance) {
    const meshStatus = meshInstance.getStatus()
    console.log()
    console.log(chalk.bold('Mesh Network:'))
    console.log(chalk.cyan('  Node ID:'), meshStatus.nodeId)
    console.log(chalk.cyan('  Port:'), meshStatus.port)
    console.log(chalk.cyan('  Uptime:'), `${Math.floor(meshStatus.uptime / 1000)}s`)
    console.log(chalk.cyan('  Connected Peers:'), meshStatus.peers.total)
    console.log(chalk.cyan('  Healthy Peers:'), chalk.green(meshStatus.peers.healthy))
    console.log(chalk.cyan('  Messages Sent:'), meshStatus.metrics.messagesSent)
    console.log(chalk.cyan('  Messages Received:'), meshStatus.metrics.messagesReceived)
    console.log(chalk.cyan('  Data Transferred:'), `${(meshStatus.metrics.bytesTransferred / 1024).toFixed(2)} KB`)
  }
}

module.exports = swarmCommand
