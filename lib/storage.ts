import { promises as fs } from "fs"
import path from "path"
import { Workflow, ExecutionLog } from "./types"
import { existsSync } from "fs"

const DATA_DIR = path.join(process.cwd(), "data")
const WORKFLOWS_FILE = path.join(DATA_DIR, "workflows.json")
const LOGS_FILE = path.join(DATA_DIR, "logs.json")

async function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    await fs.mkdir(DATA_DIR, { recursive: true })
  }
}

async function readWorkflows(): Promise<Workflow[]> {
  await ensureDataDir()
  try {
    const data = await fs.readFile(WORKFLOWS_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function writeWorkflows(workflows: Workflow[]): Promise<void> {
  await ensureDataDir()
  await fs.writeFile(WORKFLOWS_FILE, JSON.stringify(workflows, null, 2))
}

async function readLogs(): Promise<ExecutionLog[]> {
  await ensureDataDir()
  try {
    const data = await fs.readFile(LOGS_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function writeLogs(logs: ExecutionLog[]): Promise<void> {
  await ensureDataDir()
  await fs.writeFile(LOGS_FILE, JSON.stringify(logs, null, 2))
}

export async function getAllWorkflows(): Promise<Workflow[]> {
  return readWorkflows()
}

export async function getWorkflowById(id: string): Promise<Workflow | null> {
  const workflows = await readWorkflows()
  return workflows.find(w => w.id === id) || null
}

export async function saveWorkflow(workflow: Workflow): Promise<Workflow> {
  const workflows = await readWorkflows()
  const index = workflows.findIndex(w => w.id === workflow.id)
  
  if (index >= 0) {
    workflows[index] = { ...workflow, updatedAt: new Date().toISOString() }
  } else {
    workflows.push(workflow)
  }
  
  await writeWorkflows(workflows)
  return workflow
}

export async function deleteWorkflow(id: string): Promise<boolean> {
  const workflows = await readWorkflows()
  const filtered = workflows.filter(w => w.id !== id)
  
  if (filtered.length === workflows.length) {
    return false
  }
  
  await writeWorkflows(filtered)
  return true
}

export async function addExecutionLog(log: ExecutionLog): Promise<void> {
  const logs = await readLogs()
  logs.unshift(log)
  if (logs.length > 1000) {
    logs.splice(1000)
  }
  await writeLogs(logs)
}

export async function getExecutionLogs(workflowId?: string): Promise<ExecutionLog[]> {
  const logs = await readLogs()
  if (workflowId) {
    return logs.filter(log => log.workflowId === workflowId)
  }
  return logs
}

