import { promises as fs } from "fs"
import path from "path"
import { Workflow } from "./types"

const DATA_DIR = path.join(process.cwd(), "data")
const VERSIONS_DIR = path.join(DATA_DIR, "versions")

async function ensureVersionsDir() {
  try {
    await fs.access(VERSIONS_DIR)
  } catch {
    await fs.mkdir(VERSIONS_DIR, { recursive: true })
  }
}

export interface WorkflowVersion {
  id: string
  workflowId: string
  version: number
  name: string
  nodes: any[]
  connections: any[]
  createdAt: string
  createdBy?: string
  description?: string
}

export async function saveWorkflowVersion(workflow: Workflow, description?: string): Promise<WorkflowVersion> {
  await ensureVersionsDir()
  
  const versionsFile = path.join(VERSIONS_DIR, `${workflow.id}.json`)
  let versions: WorkflowVersion[] = []
  
  try {
    const data = await fs.readFile(versionsFile, "utf-8")
    versions = JSON.parse(data)
  } catch {
    versions = []
  }
  
  const versionNumber = versions.length > 0 ? Math.max(...versions.map(v => v.version)) + 1 : 1
  
  const newVersion: WorkflowVersion = {
    id: `v-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    workflowId: workflow.id,
    version: versionNumber,
    name: workflow.name,
    nodes: workflow.nodes,
    connections: workflow.connections,
    createdAt: new Date().toISOString(),
    description
  }
  
  versions.push(newVersion)
  await fs.writeFile(versionsFile, JSON.stringify(versions, null, 2))
  
  return newVersion
}

export async function getWorkflowVersions(workflowId: string): Promise<WorkflowVersion[]> {
  await ensureVersionsDir()
  
  const versionsFile = path.join(VERSIONS_DIR, `${workflowId}.json`)
  
  try {
    const data = await fs.readFile(versionsFile, "utf-8")
    return JSON.parse(data).sort((a: WorkflowVersion, b: WorkflowVersion) => b.version - a.version)
  } catch {
    return []
  }
}

export async function getWorkflowVersion(workflowId: string, version: number): Promise<WorkflowVersion | null> {
  const versions = await getWorkflowVersions(workflowId)
  return versions.find(v => v.version === version) || null
}

export async function restoreWorkflowVersion(workflowId: string, version: number): Promise<WorkflowVersion | null> {
  const versionData = await getWorkflowVersion(workflowId, version)
  if (!versionData) return null
  
  await saveWorkflowVersion({
    id: workflowId,
    name: versionData.name,
    nodes: versionData.nodes,
    connections: versionData.connections,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: "active"
  }, `Restaurado desde versión ${version}`)
  
  return versionData
}

