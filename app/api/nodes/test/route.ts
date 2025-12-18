import { NextRequest, NextResponse } from "next/server"
import { Node } from "@/lib/types"

async function executeNode(node: Node, input: any): Promise<any> {
  await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200))
  
  switch (node.name) {
    case "Webhook":
      return { received: true, data: input || {} }
    
    case "Base de Datos":
      return { 
        operation: node.config?.operation || "query",
        result: { rows: 5, data: Array.from({ length: 5 }, (_, i) => ({ id: i + 1 })) }
      }
    
    case "API REST":
      const url = node.config?.url || "https://api.example.com/endpoint"
      const method = node.config?.method || "GET"
      const headers = node.config?.headers || {}
      const body = node.config?.body ? JSON.parse(node.config.body) : null
      const proxyInfo = node.config?.useProxy ? {
        proxy: node.config.proxyUrl,
        authenticated: !!(node.config.proxyUser && node.config.proxyPass)
      } : null
      
      return { 
        status: 200,
        method,
        url,
        proxy: proxyInfo,
        response: { message: "API call successful", data: input }
      }
    
    case "Email":
      return { 
        sent: true,
        to: node.config?.to || "example@email.com",
        subject: node.config?.subject || "Notification",
        body: node.config?.body || ""
      }
    
    case "Archivo":
      return { 
        operation: node.config?.operation || "write",
        file: node.config?.filename || "output.txt",
        content: node.config?.content || "",
        success: true
      }
    
    case "Cloud Storage":
      return { 
        operation: node.config?.operation || "upload",
        bucket: node.config?.bucket || "default",
        path: node.config?.path || "/files/",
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
      return { 
        sent: true,
        channel: node.config?.channel || "general",
        message: node.config?.message || "Notification"
      }
    
    case "E-commerce":
      return { 
        orderId: `ORD-${Date.now()}`,
        status: "processed",
        items: input?.items || []
      }
    
    case "Pagos":
      return { 
        transactionId: `TXN-${Date.now()}`,
        status: "completed",
        amount: node.config?.amount || 0,
        currency: node.config?.currency || "USD"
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
        cron: node.config?.cron || "0 0 * * *",
        timestamp: new Date().toISOString()
      }
    
    case "Transformar Datos":
      const inputFormat = node.config?.inputFormat || "json"
      const outputFormat = node.config?.outputFormat || "json"
      const fieldMapping = node.config?.fieldMapping || {}
      
      let transformed = input
      if (fieldMapping && Object.keys(fieldMapping).length > 0) {
        transformed = {}
        Object.entries(fieldMapping).forEach(([oldField, newField]: [string, any]) => {
          if (input && input[oldField] !== undefined) {
            transformed[newField] = input[oldField]
          }
        })
      }
      
      return {
        inputFormat,
        outputFormat,
        original: input,
        transformed,
        fieldMapping
      }
    
    case "Filtrar":
      const condition = node.config?.condition || "equals"
      const field = node.config?.field || ""
      const value = node.config?.value || ""
      
      let filtered = []
      if (Array.isArray(input)) {
        filtered = input.filter((item: any) => {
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
        inputCount: Array.isArray(input) ? input.length : 0,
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
          result = func(input)
        } else {
          result = { executed: true, language, code, input }
        }
        
        return {
          success: true,
          language,
          result,
          executed: true
        }
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
          language,
          executed: false
        }
      }
    
    default:
      return { 
        executed: true,
        nodeType: node.name,
        input: input
      }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { node, input } = body
    
    if (!node || !node.name) {
      return NextResponse.json({ error: "Nodo requerido" }, { status: 400 })
    }
    
    const startTime = Date.now()
    try {
      const result = await executeNode(node, input || {})
      const duration = Date.now() - startTime
      
      return NextResponse.json({
        success: true,
        result,
        duration,
        timestamp: new Date().toISOString()
      })
    } catch (error: any) {
      const duration = Date.now() - startTime
      return NextResponse.json({
        success: false,
        error: error.message,
        duration,
        timestamp: new Date().toISOString()
      }, { status: 500 })
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

