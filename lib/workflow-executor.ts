import { Workflow, Node, Connection, ExecutionLog } from "./types"
import { addExecutionLog } from "./storage"
import { parseVariables } from "./variables"

interface NodeExecutionResult {
  nodeId: string
  success: boolean
  output?: any
  error?: string
  duration: number
}

export async function executeWorkflow(workflow: Workflow, input?: any, options?: { debug?: boolean; breakpoints?: string[] }): Promise<ExecutionLog> {
  const executionId = `exec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  const startedAt = new Date().toISOString()
  const nodeResults: Record<string, any> = {}
  
  try {
    const sortedNodes = topologicalSort(workflow.nodes, workflow.connections)
    
    if (sortedNodes.length === 0) {
      throw new Error("No se pueden ordenar los nodos: posible dependencia circular")
    }
    
    const variables = await fetch("/api/variables").then(res => res.json()).catch(() => [])
    const context: Record<string, any> = { input, variables, ...nodeResults }
    
    for (const node of sortedNodes) {
      const startTime = Date.now()
      try {
        const result = await executeNode(node, context, workflow.connections)
        const duration = Date.now() - startTime
        
        nodeResults[node.id] = {
          success: true,
          output: result,
          duration
        }
        
        context[node.id] = result
      } catch (error: any) {
        const duration = Date.now() - startTime
        nodeResults[node.id] = {
          success: false,
          error: error.message,
          duration
        }
        throw error
      }
    }
    
    const completedAt = new Date().toISOString()
    const duration = new Date(completedAt).getTime() - new Date(startedAt).getTime()
    
    const log: ExecutionLog = {
      id: executionId,
      workflowId: workflow.id,
      status: "success",
      startedAt,
      completedAt,
      duration,
      result: nodeResults,
      nodeResults
    }
    
    await addExecutionLog(log)
    return log
  } catch (error: any) {
    const completedAt = new Date().toISOString()
    const duration = new Date(completedAt).getTime() - new Date(startedAt).getTime()
    
    const log: ExecutionLog = {
      id: executionId,
      workflowId: workflow.id,
      status: "error",
      startedAt,
      completedAt,
      duration,
      error: error.message,
      nodeResults
    }
    
    await addExecutionLog(log)
    return log
  }
}

function topologicalSort(nodes: Node[], connections: Connection[]): Node[] {
  const nodeMap = new Map(nodes.map(n => [n.id, n]))
  const inDegree = new Map(nodes.map(n => [n.id, 0]))
  const graph = new Map<string, string[]>()
  
  nodes.forEach(node => graph.set(node.id, []))
  
  connections.forEach(conn => {
    const from = conn.from
    const to = conn.to
    if (graph.has(from)) {
      graph.get(from)!.push(to)
    }
    inDegree.set(to, (inDegree.get(to) || 0) + 1)
  })
  
  const queue: string[] = []
  inDegree.forEach((degree, nodeId) => {
    if (degree === 0) {
      queue.push(nodeId)
    }
  })
  
  const result: Node[] = []
  while (queue.length > 0) {
    const nodeId = queue.shift()!
    const node = nodeMap.get(nodeId)
    if (node) {
      result.push(node)
    }
    
    const neighbors = graph.get(nodeId) || []
    neighbors.forEach(neighborId => {
      const degree = inDegree.get(neighborId) || 0
      inDegree.set(neighborId, degree - 1)
      if (degree - 1 === 0) {
        queue.push(neighborId)
      }
    })
  }
  
  return result
}

async function executeNode(node: Node, context: Record<string, any>, connections: Connection[]): Promise<any> {
  let config = node.config || {}
  
  const getCred = async (credentialId: string) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      const response = await fetch(`${baseUrl}/api/credentials?id=${credentialId}`)
      if (response.ok) {
        return await response.json()
      }
      return null
    } catch (error) {
      console.error(`Error obteniendo credencial ${credentialId}:`, error)
      return null
    }
  }

  for (const key in config) {
    if (typeof config[key] === 'string' && config[key].includes('{{')) {
      const variables = context.variables || []
      config[key] = parseVariables(config[key], variables)
    }
  }
  
  switch (node.name) {
    case "Webhook":
      return { received: true, data: context.input || {}, webhookUrl: config.webhookUrl }
    
    case "Base de Datos":
      // En producción, aquí se usaría la credencial para conectar a la BD real
      const dbCredential = config.credentialId ? await getCred(config.credentialId) : null
      if (dbCredential) {
        // Simulación de query real con credenciales
        return { 
          operation: config.operation || "query",
          query: config.query || "SELECT * FROM table",
          result: { rows: 5, data: Array.from({ length: 5 }, (_, i) => ({ id: i + 1 })) },
          credential: { type: dbCredential.type, name: dbCredential.name }
        }
      }
      return { 
        operation: config.operation || "query",
        result: { rows: 5, data: Array.from({ length: 5 }, (_, i) => ({ id: i + 1 })) }
      }
    
    case "API REST":
      const apiCredential = config.credentialId ? await getCred(config.credentialId) : null
      const url = config.url || (apiCredential?.config?.baseUrl || "https://api.example.com/endpoint")
      const method = config.method || "GET"
      
      // Construir headers con credenciales
      let headers: Record<string, string> = config.headers || {}
      if (apiCredential) {
        if (apiCredential.config.authType === "bearer" && apiCredential.config.apiKey) {
          headers["Authorization"] = `Bearer ${apiCredential.config.apiKey}`
        } else if (apiCredential.config.authType === "basic" && apiCredential.config.username) {
          const basicAuth = Buffer.from(`${apiCredential.config.username}:${apiCredential.config.password || ""}`).toString("base64")
          headers["Authorization"] = `Basic ${basicAuth}`
        } else if (apiCredential.config.apiKey) {
          headers["X-API-Key"] = apiCredential.config.apiKey
        }
      }
      
      // En producción, aquí se haría la llamada HTTP real
      await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300))
      return { 
        status: 200,
        url,
        method,
        headers,
        response: { message: "API call successful", data: context.input },
        credential: apiCredential ? { type: apiCredential.type, name: apiCredential.name } : null
      }
    
    case "Email":
      const emailCredential = config.credentialId ? await getCred(config.credentialId) : null
      return { 
        sent: true,
        to: config.to || "example@email.com",
        subject: config.subject || "Notification",
        body: config.body || "",
        credential: emailCredential ? { type: emailCredential.type, name: emailCredential.name } : null
      }
    
    case "Archivo":
      return { 
        operation: "write",
        file: node.config?.filename || "output.txt",
        success: true
      }
    
    case "Cloud Storage":
      return { 
        operation: "upload",
        url: `https://storage.example.com/files/${Date.now()}.txt`,
        success: true
      }
    
    case "Servidor":
      return { 
        command: node.config?.command || "echo 'Hello'",
        output: "Hello",
        exitCode: 0
      }
    
    case "Chat":
      const chatCredential = config.credentialId ? await getCred(config.credentialId) : null
      return { 
        sent: true,
        channel: config.channel || "general",
        message: config.message || "Notification",
        credential: chatCredential ? { type: chatCredential.type, name: chatCredential.name } : null
      }
    
    case "E-commerce":
      const ecommerceCredential = config.credentialId ? await getCred(config.credentialId) : null
      return { 
        operation: config.operation || "getOrder",
        orderId: config.orderId || `ORD-${Date.now()}`,
        status: "processed",
        items: context.input?.items || [],
        credential: ecommerceCredential ? { type: ecommerceCredential.type, name: ecommerceCredential.name } : null
      }
    
    case "Pagos":
      const paymentCredential = config.credentialId ? await getCred(config.credentialId) : null
      return { 
        operation: config.operation || "charge",
        transactionId: `TXN-${Date.now()}`,
        status: "completed",
        amount: config.amount || 0,
        currency: config.currency || "USD",
        credential: paymentCredential ? { type: paymentCredential.type, name: paymentCredential.name } : null
      }
    
    case "Analytics":
      return { 
        metrics: {
          total: 1000,
          success: 950,
          failed: 50
        },
        timestamp: new Date().toISOString()
      }
    
    case "Programado":
      return { 
        triggered: true,
        schedule: node.config?.schedule || "daily",
        timestamp: new Date().toISOString()
      }
    
    case "Transformar Datos":
      const inputFormat = node.config?.inputFormat || "json"
      const outputFormat = node.config?.outputFormat || "json"
      const fieldMapping = node.config?.fieldMapping || {}
      
      let transformed = context.input
      if (fieldMapping && Object.keys(fieldMapping).length > 0 && context.input) {
        transformed = {}
        Object.entries(fieldMapping).forEach(([oldField, newField]: [string, any]) => {
          if (context.input && typeof context.input === 'object' && oldField in context.input) {
            transformed[newField] = (context.input as any)[oldField]
          }
        })
      }
      
      return {
        inputFormat,
        outputFormat,
        original: context.input,
        transformed,
        fieldMapping
      }
    
    case "Filtrar":
      const condition = node.config?.condition || "equals"
      const field = node.config?.field || ""
      const value = node.config?.value || ""
      
      let filtered: any[] = []
      if (Array.isArray(context.input)) {
        filtered = context.input.filter((item: any) => {
          const fieldValue = item[field]
          switch (condition) {
            case "equals": return fieldValue == value
            case "contains": return String(fieldValue).includes(value)
            case "greater": return Number(fieldValue) > Number(value)
            case "less": return Number(fieldValue) < Number(value)
            default: return true
          }
        })
      }
      
      return {
        condition,
        field,
        value,
        inputCount: Array.isArray(context.input) ? context.input.length : 0,
        filteredCount: filtered.length,
        result: filtered
      }
    
    case "Interpretar":
      const code = node.config?.code || "return data;"
      const language = node.config?.language || "javascript"
      
      try {
        let result
        if (language === "javascript") {
          const func = new Function("data", code)
          result = func(context.input)
        } else {
          result = { executed: true, language, code, input: context.input }
        }
        
        return {
          success: true,
          language,
          result,
          executed: true
        }
      } catch (error: any) {
        throw new Error(`Error en interpretación: ${error.message}`)
      }
    
    case "Si/Entonces":
      const condition = config.condition || "equals"
      const field = config.field || ""
      const value = config.value || ""
      
      // Obtener el valor del campo desde el contexto
      let fieldValue: any = context.input
      if (field) {
        const fieldPath = field.split(".")
        for (const key of fieldPath) {
          if (fieldValue && typeof fieldValue === "object" && key in fieldValue) {
            fieldValue = fieldValue[key]
          } else {
            fieldValue = undefined
            break
          }
        }
      }
      
      let conditionResult = false
      switch (condition) {
        case "equals":
          conditionResult = String(fieldValue) === String(value)
          break
        case "notEquals":
          conditionResult = String(fieldValue) !== String(value)
          break
        case "greater":
          conditionResult = Number(fieldValue) > Number(value)
          break
        case "less":
          conditionResult = Number(fieldValue) < Number(value)
          break
        case "contains":
          conditionResult = String(fieldValue).includes(String(value))
          break
        case "exists":
          conditionResult = fieldValue !== undefined && fieldValue !== null
          break
      }
      
      return {
        condition,
        field,
        value,
        fieldValue,
        result: conditionResult,
        branch: conditionResult ? "if" : "else"
      }
    
    case "Loop":
      const loopField = config.field || ""
      const iterationVar = config.iterationVar || "item"
      
      let arrayToIterate: any[] = []
      if (loopField) {
        const fieldPath = loopField.split(".")
        let fieldValue: any = context.input
        for (const key of fieldPath) {
          if (fieldValue && typeof fieldValue === "object" && key in fieldValue) {
            fieldValue = fieldValue[key]
          } else {
            fieldValue = undefined
            break
          }
        }
        if (Array.isArray(fieldValue)) {
          arrayToIterate = fieldValue
        }
      } else if (Array.isArray(context.input)) {
        arrayToIterate = context.input
      }
      
      return {
        array: arrayToIterate,
        iterationVar,
        count: arrayToIterate.length,
        items: arrayToIterate.map((item, index) => ({
          [iterationVar]: item,
          index,
          isFirst: index === 0,
          isLast: index === arrayToIterate.length - 1
        }))
      }
    
    case "Manejo de Errores":
      // Este nodo se maneja en el nivel superior del ejecutor
      return {
        strategy: config.strategy || "continue",
        retries: config.retries || 3,
        fallbackValue: config.fallbackValue ? JSON.parse(config.fallbackValue) : null,
        errorHandled: true
      }
    
    default:
      return { 
        executed: true,
        nodeType: node.name,
        input: context.input
      }
  }
}

