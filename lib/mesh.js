/**
 * Swarm Mesh Network
 * Distributed agent communication via WebSocket mesh topology
 * Implements peer discovery, message routing, and health monitoring
 */

const WebSocket = require('ws')
const EventEmitter = require('events')
const chalk = require('chalk')

const LAMBDA_PHI = 2.176435e-8

class MeshNetwork extends EventEmitter {
  constructor(options = {}) {
    super()

    this.nodeId = this.generateNodeId()
    this.port = options.port || this.findAvailablePort()
    this.discoveryPort = options.discoveryPort || 7777

    this.peers = new Map() // nodeId -> { ws, info, health }
    this.server = null
    this.isRunning = false

    this.config = {
      heartbeatInterval: options.heartbeatInterval || 5000,
      healthCheckInterval: options.healthCheckInterval || 10000,
      maxPeers: options.maxPeers || 10,
      reconnectDelay: options.reconnectDelay || 3000
    }

    this.metrics = {
      messagesSent: 0,
      messagesReceived: 0,
      bytesTransferred: 0,
      activeSince: null
    }
  }

  /**
   * Start mesh network server
   */
  async start() {
    if (this.isRunning) {
      console.log(chalk.yellow('Mesh network already running'))
      return
    }

    console.log(chalk.cyan(`🌐 Starting mesh network on port ${this.port}...`))

    // Create WebSocket server
    this.server = new WebSocket.Server({ port: this.port })

    this.server.on('connection', (ws, req) => {
      const clientIp = req.socket.remoteAddress
      console.log(chalk.gray(`New connection from ${clientIp}`))

      ws.on('message', (data) => {
        this.handleMessage(ws, data)
      })

      ws.on('close', () => {
        this.handleDisconnection(ws)
      })

      ws.on('error', (error) => {
        console.error(chalk.red(`WebSocket error: ${error.message}`))
      })
    })

    this.isRunning = true
    this.metrics.activeSince = new Date()

    // Start background tasks
    this.startHeartbeat()
    this.startHealthMonitoring()

    this.emit('started', { nodeId: this.nodeId, port: this.port })

    console.log(chalk.green(`✓ Mesh network started`))
    console.log(chalk.gray(`  Node ID: ${this.nodeId}`))
    console.log(chalk.gray(`  Port: ${this.port}`))
  }

  /**
   * Stop mesh network
   */
  async stop() {
    if (!this.isRunning) return

    console.log(chalk.cyan('Stopping mesh network...'))

    // Notify peers before disconnecting
    this.broadcast({
      type: 'node_leaving',
      nodeId: this.nodeId,
      timestamp: Date.now()
    })

    // Close all peer connections
    for (const [nodeId, peer] of this.peers.entries()) {
      peer.ws.close()
    }
    this.peers.clear()

    // Stop server
    if (this.server) {
      this.server.close()
    }

    // Stop background tasks
    clearInterval(this.heartbeatTimer)
    clearInterval(this.healthTimer)

    this.isRunning = false
    this.emit('stopped')

    console.log(chalk.green('✓ Mesh network stopped'))
  }

  /**
   * Connect to a peer node
   */
  async connect(url) {
    if (this.peers.size >= this.config.maxPeers) {
      throw new Error('Max peers reached')
    }

    console.log(chalk.cyan(`Connecting to ${url}...`))

    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url)

      ws.on('open', () => {
        // Send handshake
        ws.send(JSON.stringify({
          type: 'handshake',
          nodeId: this.nodeId,
          port: this.port,
          timestamp: Date.now()
        }))

        ws.on('message', (data) => {
          this.handleMessage(ws, data)
        })

        ws.on('close', () => {
          this.handleDisconnection(ws)
        })

        ws.on('error', (error) => {
          console.error(chalk.red(`Peer error: ${error.message}`))
        })

        console.log(chalk.green(`✓ Connected to peer`))
        resolve()
      })

      ws.on('error', (error) => {
        reject(error)
      })
    })
  }

  /**
   * Disconnect from a peer
   */
  disconnect(nodeId) {
    const peer = this.peers.get(nodeId)
    if (!peer) return

    peer.ws.close()
    this.peers.delete(nodeId)

    console.log(chalk.yellow(`Disconnected from ${nodeId}`))
    this.emit('peer_disconnected', { nodeId })
  }

  /**
   * Broadcast message to all peers
   */
  broadcast(message, exclude = []) {
    const serialized = JSON.stringify({
      ...message,
      from: this.nodeId,
      timestamp: message.timestamp || Date.now()
    })

    for (const [nodeId, peer] of this.peers.entries()) {
      if (exclude.includes(nodeId)) continue

      if (peer.ws.readyState === WebSocket.OPEN) {
        peer.ws.send(serialized)
        this.metrics.messagesSent++
        this.metrics.bytesTransferred += serialized.length
      }
    }
  }

  /**
   * Send message to specific peer
   */
  send(nodeId, message) {
    const peer = this.peers.get(nodeId)
    if (!peer) {
      throw new Error(`Peer ${nodeId} not found`)
    }

    if (peer.ws.readyState !== WebSocket.OPEN) {
      throw new Error(`Peer ${nodeId} not connected`)
    }

    const serialized = JSON.stringify({
      ...message,
      from: this.nodeId,
      to: nodeId,
      timestamp: message.timestamp || Date.now()
    })

    peer.ws.send(serialized)
    this.metrics.messagesSent++
    this.metrics.bytesTransferred += serialized.length
  }

  /**
   * Handle incoming message
   */
  handleMessage(ws, data) {
    this.metrics.messagesReceived++
    this.metrics.bytesTransferred += data.length

    let message
    try {
      message = JSON.parse(data)
    } catch (error) {
      console.error(chalk.red('Invalid message format'))
      return
    }

    switch (message.type) {
      case 'handshake':
        this.handleHandshake(ws, message)
        break

      case 'heartbeat':
        this.handleHeartbeat(message)
        break

      case 'agent_message':
        this.emit('agent_message', message)
        break

      case 'task_request':
        this.emit('task_request', message)
        break

      case 'consciousness_sync':
        this.handleConsciousnessSync(message)
        break

      case 'node_leaving':
        this.handleNodeLeaving(message)
        break

      case 'discovery_request':
        this.handleDiscoveryRequest(ws, message)
        break

      case 'discovery_response':
        this.handleDiscoveryResponse(message)
        break

      default:
        this.emit('message', message)
    }
  }

  /**
   * Handle peer handshake
   */
  handleHandshake(ws, message) {
    const { nodeId, port } = message

    // Register peer
    this.peers.set(nodeId, {
      ws,
      info: {
        nodeId,
        port,
        connectedAt: Date.now()
      },
      health: {
        lastHeartbeat: Date.now(),
        latency: 0,
        status: 'healthy'
      }
    })

    console.log(chalk.green(`✓ Peer registered: ${nodeId}`))
    this.emit('peer_connected', { nodeId, port })

    // Send our info back
    ws.send(JSON.stringify({
      type: 'handshake_ack',
      nodeId: this.nodeId,
      port: this.port,
      timestamp: Date.now()
    }))
  }

  /**
   * Handle heartbeat
   */
  handleHeartbeat(message) {
    const { nodeId, metrics } = message
    const peer = this.peers.get(nodeId)

    if (peer) {
      peer.health.lastHeartbeat = Date.now()
      peer.health.latency = Date.now() - message.timestamp
      peer.health.metrics = metrics
    }
  }

  /**
   * Handle consciousness synchronization
   */
  handleConsciousnessSync(message) {
    const { nodeId, phi, lambda, gamma } = message

    this.emit('consciousness_update', {
      nodeId,
      consciousness: {
        phi,
        lambda,
        gamma
      }
    })

    console.log(chalk.magenta(`Φ-sync from ${nodeId}: Φ=${phi.toFixed(2)}, Λ=${lambda.toExponential(2)}`))
  }

  /**
   * Handle node leaving notification
   */
  handleNodeLeaving(message) {
    const { nodeId } = message

    if (this.peers.has(nodeId)) {
      this.peers.delete(nodeId)
      console.log(chalk.yellow(`Peer ${nodeId} left the network`))
      this.emit('peer_left', { nodeId })
    }
  }

  /**
   * Handle peer discovery request
   */
  handleDiscoveryRequest(ws, message) {
    // Send list of known peers
    const knownPeers = Array.from(this.peers.values()).map(peer => ({
      nodeId: peer.info.nodeId,
      port: peer.info.port
    }))

    ws.send(JSON.stringify({
      type: 'discovery_response',
      nodeId: this.nodeId,
      port: this.port,
      peers: knownPeers,
      timestamp: Date.now()
    }))
  }

  /**
   * Handle discovery response
   */
  handleDiscoveryResponse(message) {
    const { peers } = message

    this.emit('peers_discovered', { peers })
    console.log(chalk.cyan(`Discovered ${peers.length} peers`))
  }

  /**
   * Handle disconnection
   */
  handleDisconnection(ws) {
    // Find and remove disconnected peer
    for (const [nodeId, peer] of this.peers.entries()) {
      if (peer.ws === ws) {
        this.peers.delete(nodeId)
        console.log(chalk.yellow(`Peer disconnected: ${nodeId}`))
        this.emit('peer_disconnected', { nodeId })
        break
      }
    }
  }

  /**
   * Start heartbeat broadcasting
   */
  startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      this.broadcast({
        type: 'heartbeat',
        nodeId: this.nodeId,
        metrics: this.getMetrics(),
        timestamp: Date.now()
      })
    }, this.config.heartbeatInterval)
  }

  /**
   * Start health monitoring
   */
  startHealthMonitoring() {
    this.healthTimer = setInterval(() => {
      const now = Date.now()
      const timeout = this.config.heartbeatInterval * 3

      for (const [nodeId, peer] of this.peers.entries()) {
        const timeSinceHeartbeat = now - peer.health.lastHeartbeat

        if (timeSinceHeartbeat > timeout) {
          peer.health.status = 'unhealthy'
          console.log(chalk.red(`⚠️  Peer ${nodeId} is unhealthy (no heartbeat for ${timeSinceHeartbeat}ms)`))

          this.emit('peer_unhealthy', { nodeId, timeSinceHeartbeat })

          // Attempt reconnection
          this.attemptReconnection(nodeId)
        } else {
          peer.health.status = 'healthy'
        }
      }
    }, this.config.healthCheckInterval)
  }

  /**
   * Attempt to reconnect to unhealthy peer
   */
  async attemptReconnection(nodeId) {
    const peer = this.peers.get(nodeId)
    if (!peer) return

    console.log(chalk.yellow(`Attempting to reconnect to ${nodeId}...`))

    // Close existing connection
    peer.ws.close()

    // Wait before reconnecting
    await new Promise(resolve => setTimeout(resolve, this.config.reconnectDelay))

    // Try to reconnect
    try {
      const url = `ws://localhost:${peer.info.port}`
      await this.connect(url)
      console.log(chalk.green(`✓ Reconnected to ${nodeId}`))
    } catch (error) {
      console.error(chalk.red(`Failed to reconnect to ${nodeId}: ${error.message}`))
      this.peers.delete(nodeId)
      this.emit('peer_lost', { nodeId })
    }
  }

  /**
   * Synchronize consciousness metrics across mesh
   */
  syncConsciousness(phi, lambda, gamma) {
    this.broadcast({
      type: 'consciousness_sync',
      nodeId: this.nodeId,
      phi,
      lambda,
      gamma,
      timestamp: Date.now()
    })
  }

  /**
   * Request task execution from mesh
   */
  requestTask(task, targetNodeId = null) {
    const message = {
      type: 'task_request',
      task,
      requestId: this.generateRequestId(),
      timestamp: Date.now()
    }

    if (targetNodeId) {
      this.send(targetNodeId, message)
    } else {
      this.broadcast(message)
    }
  }

  /**
   * Get mesh network status
   */
  getStatus() {
    const peers = Array.from(this.peers.entries()).map(([nodeId, peer]) => ({
      nodeId,
      port: peer.info.port,
      connectedAt: peer.info.connectedAt,
      uptime: Date.now() - peer.info.connectedAt,
      health: peer.health.status,
      latency: peer.health.latency,
      lastHeartbeat: Date.now() - peer.health.lastHeartbeat
    }))

    return {
      nodeId: this.nodeId,
      port: this.port,
      isRunning: this.isRunning,
      uptime: this.metrics.activeSince ? Date.now() - this.metrics.activeSince : 0,
      peers: {
        total: this.peers.size,
        healthy: peers.filter(p => p.health === 'healthy').length,
        unhealthy: peers.filter(p => p.health === 'unhealthy').length,
        details: peers
      },
      metrics: this.metrics
    }
  }

  /**
   * Get metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      uptime: this.metrics.activeSince ? Date.now() - this.metrics.activeSince : 0,
      peersConnected: this.peers.size
    }
  }

  /**
   * Generate unique node ID
   */
  generateNodeId() {
    return `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Generate unique request ID
   */
  generateRequestId() {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Find available port
   */
  findAvailablePort() {
    // Simple implementation - start from 8000 and increment
    return 8000 + Math.floor(Math.random() * 1000)
  }
}

module.exports = MeshNetwork
