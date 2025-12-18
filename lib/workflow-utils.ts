import { Node, Connection } from "@/lib/types"

export function validateWorkflow(nodes: Node[], connections: Connection[]): { valid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = []
  const warnings: string[] = []

  if (nodes.length === 0) {
    errors.push("El workflow debe tener al menos un nodo")
    return { valid: false, errors, warnings }
  }

  const triggerNodes = nodes.filter(n => n.type === "trigger")
  if (triggerNodes.length === 0) {
    errors.push("El workflow debe tener al menos un nodo trigger")
  }

  if (triggerNodes.length > 1) {
    errors.push("Solo puede haber un nodo trigger por workflow")
  }

  const nodeIds = new Set(nodes.map(n => n.id))
  const invalidConnections: string[] = []
  
  connections.forEach(conn => {
    if (!nodeIds.has(conn.from)) {
      invalidConnections.push(`origen "${conn.from}"`)
    }
    if (!nodeIds.has(conn.to)) {
      invalidConnections.push(`destino "${conn.to}"`)
    }
    if (conn.from === conn.to) {
      errors.push(`Conexión circular: el nodo "${conn.from}" se conecta a sí mismo`)
    }
  })

  if (invalidConnections.length > 0) {
    errors.push(`Conexiones inválidas: ${invalidConnections.join(", ")}`)
  }

  const hasCircularDependency = checkCircularDependency(nodes, connections)
  if (hasCircularDependency) {
    errors.push("El workflow tiene dependencias circulares")
  }

  const isolatedNodes = nodes.filter(node => {
    if (node.type === "trigger") return false
    const hasConnection = connections.some(
      conn => conn.from === node.id || conn.to === node.id
    )
    return !hasConnection
  })

  if (isolatedNodes.length > 0) {
    warnings.push(`${isolatedNodes.length} nodo(s) no están conectados: ${isolatedNodes.map(n => n.name).join(", ")}`)
  }

  nodes.forEach(node => {
    if (node.config) {
      if (node.name === "API REST" && !node.config.url && !node.config.credentialId) {
        warnings.push(`Nodo "${node.name}" (${node.id}): Falta URL o credencial`)
      }
      if (node.name === "Base de Datos" && !node.config.query && !node.config.credentialId) {
        warnings.push(`Nodo "${node.name}" (${node.id}): Falta query o credencial`)
      }
      if (node.name === "Email" && !node.config.to && !node.config.credentialId) {
        warnings.push(`Nodo "${node.name}" (${node.id}): Falta destinatario o credencial`)
      }
    } else {
      if (["API REST", "Base de Datos", "Email", "Cloud Storage"].includes(node.name)) {
        warnings.push(`Nodo "${node.name}" (${node.id}): No tiene configuración`)
      }
    }
  })

  return {
    valid: errors.length === 0,
    errors,
    warnings
  }
}

function checkCircularDependency(nodes: Node[], connections: Connection[]): boolean {
  const graph = new Map<string, string[]>()
  nodes.forEach(node => graph.set(node.id, []))
  connections.forEach(conn => {
    if (graph.has(conn.from)) {
      graph.get(conn.from)!.push(conn.to)
    }
  })

  const visited = new Set<string>()
  const recStack = new Set<string>()

  function hasCycle(nodeId: string): boolean {
    if (recStack.has(nodeId)) return true
    if (visited.has(nodeId)) return false

    visited.add(nodeId)
    recStack.add(nodeId)

    const neighbors = graph.get(nodeId) || []
    for (const neighbor of neighbors) {
      if (hasCycle(neighbor)) return true
    }

    recStack.delete(nodeId)
    return false
  }

  for (const nodeId of graph.keys()) {
    if (!visited.has(nodeId) && hasCycle(nodeId)) {
      return true
    }
  }

  return false
}

export function exportWorkflow(nodes: Node[], connections: Connection[], name: string) {
  // Excluir la propiedad 'icon' que es un elemento React y no es serializable
  // Usar type assertion para acceder a propiedades que pueden no estar en la interfaz
  const nodesWithoutIcons = nodes.map((node) => {
    const { icon, ...nodeWithoutIcon } = node as any
    return nodeWithoutIcon
  })
  
  const exportData = {
    name,
    version: "1.0.0",
    nodes: nodesWithoutIcons,
    connections,
    exportedAt: new Date().toISOString()
  }

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${name.replace(/\s+/g, "_")}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function importWorkflow(file: File): Promise<{ nodes: Node[], connections: Connection[], name: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        resolve({
          nodes: data.nodes || [],
          connections: data.connections || [],
          name: data.name || "Workflow Importado"
        })
      } catch (error) {
        reject(new Error("Archivo inválido"))
      }
    }
    reader.onerror = () => reject(new Error("Error al leer el archivo"))
    reader.readAsText(file)
  })
}

