/**
 * Mesh Command
 * Manage swarm mesh network
 */

const chalk = require('chalk')
const ora = require('ora')
const MeshNetwork = require('../lib/mesh')

let meshInstance = null

async function meshCommand(options) {
  const spinner = ora()

  try {
    if (options.status) {
      await showMeshStatus(spinner)
    } else if (options.nodes) {
      await listNodes(spinner)
    } else if (options.connect) {
      await connectToNode(options.connect, spinner)
    } else if (options.disconnect) {
      await disconnectFromNode(options.disconnect, spinner)
    } else {
      console.log(chalk.yellow('Please specify an action: --status, --nodes, --connect, or --disconnect'))
    }
  } catch (error) {
    spinner.fail(chalk.red(`Error: ${error.message}`))
    if (options.verbose) {
      console.error(error)
    }
  }
}

async function showMeshStatus(spinner) {
  if (!meshInstance) {
    console.log(chalk.yellow('Mesh network not running'))
    console.log(chalk.gray('Start the swarm first: aura swarm --start'))
    return
  }

  spinner.start('Fetching mesh status...')

  const status = meshInstance.getStatus()

  spinner.stop()

  console.log(chalk.bold('\n🌐 Mesh Network Status\n'))
  console.log(chalk.gray('─'.repeat(50)))
  console.log(chalk.cyan('Node ID:'), status.nodeId)
  console.log(chalk.cyan('Port:'), status.port)
  console.log(chalk.cyan('Status:'), status.isRunning ? chalk.green('Running') : chalk.red('Stopped'))
  console.log(chalk.cyan('Uptime:'), `${Math.floor(status.uptime / 1000)}s`)
  console.log(chalk.gray('─'.repeat(50)))
  console.log()

  console.log(chalk.bold('Peers:\n'))
  console.log(chalk.cyan('Total:'), status.peers.total)
  console.log(chalk.cyan('Healthy:'), chalk.green(status.peers.healthy))
  console.log(chalk.cyan('Unhealthy:'), status.peers.unhealthy > 0 ? chalk.red(status.peers.unhealthy) : status.peers.unhealthy)
  console.log()

  console.log(chalk.bold('Metrics:\n'))
  console.log(chalk.cyan('Messages Sent:'), status.metrics.messagesSent)
  console.log(chalk.cyan('Messages Received:'), status.metrics.messagesReceived)
  console.log(chalk.cyan('Data Transferred:'), `${(status.metrics.bytesTransferred / 1024).toFixed(2)} KB`)
  console.log(chalk.gray('─'.repeat(50)))
}

async function listNodes(spinner) {
  if (!meshInstance) {
    console.log(chalk.yellow('Mesh network not running'))
    return
  }

  spinner.start('Fetching connected nodes...')

  const status = meshInstance.getStatus()

  spinner.stop()

  if (status.peers.total === 0) {
    console.log(chalk.yellow('No peers connected'))
    return
  }

  console.log(chalk.bold(`\n📡 ${status.peers.total} Connected Node(s)\n`))

  status.peers.details.forEach((peer, idx) => {
    const healthColor = peer.health === 'healthy' ? 'green' : 'red'

    console.log(chalk.gray(`${idx + 1}.`), chalk.bold(peer.nodeId))
    console.log(chalk.gray('   Port:'), peer.port)
    console.log(chalk.gray('   Health:'), chalk[healthColor](peer.health))
    console.log(chalk.gray('   Latency:'), `${peer.latency}ms`)
    console.log(chalk.gray('   Uptime:'), `${Math.floor(peer.uptime / 1000)}s`)
    console.log(chalk.gray('   Last Heartbeat:'), `${Math.floor(peer.lastHeartbeat / 1000)}s ago`)
    console.log()
  })
}

async function connectToNode(url, spinner) {
  if (!meshInstance) {
    // Initialize mesh if not running
    meshInstance = new MeshNetwork()
    await meshInstance.start()
  }

  spinner.start(`Connecting to ${url}...`)

  try {
    await meshInstance.connect(url)
    spinner.succeed(chalk.green(`✓ Connected to ${url}`))

    const status = meshInstance.getStatus()
    console.log(chalk.gray(`Total peers: ${status.peers.total}`))
  } catch (error) {
    spinner.fail(chalk.red(`Failed to connect: ${error.message}`))
  }
}

async function disconnectFromNode(nodeId, spinner) {
  if (!meshInstance) {
    console.log(chalk.yellow('Mesh network not running'))
    return
  }

  spinner.start(`Disconnecting from ${nodeId}...`)

  meshInstance.disconnect(nodeId)

  spinner.succeed(chalk.green(`✓ Disconnected from ${nodeId}`))
}

// Export mesh instance for swarm command
function setMeshInstance(instance) {
  meshInstance = instance
}

function getMeshInstance() {
  return meshInstance
}

module.exports = meshCommand
module.exports.setMeshInstance = setMeshInstance
module.exports.getMeshInstance = getMeshInstance
