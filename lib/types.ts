export interface Node {
  id: string
  type: string
  name: string
  x: number
  y: number
  color: string
  config?: Record<string, any>
}

export interface Connection {
  id: string
  from: string
  to: string
}

export interface Workflow {
  id: string
  name: string
  description?: string
  nodes: Node[]
  connections: Connection[]
  createdAt: string
  updatedAt: string
  status: "active" | "inactive" | "running"
}

export interface ExecutionLog {
  id: string
  workflowId: string
  status: "success" | "error" | "running"
  startedAt: string
  completedAt?: string
  duration?: number
  result?: any
  error?: string
  nodeResults?: Record<string, any>
}

