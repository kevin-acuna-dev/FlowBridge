import { NextRequest, NextResponse } from "next/server"
import { getAllWorkflows, getWorkflowById } from "@/lib/storage"
import { executeWorkflow } from "@/lib/workflow-executor"

export async function POST(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const workflowId = searchParams.get("workflowId")
    const workflowName = searchParams.get("name")
    
    const body = await request.json().catch(() => ({}))
    const headers = Object.fromEntries(request.headers.entries())
    
    let workflow
    
    if (workflowId) {
      workflow = await getWorkflowById(workflowId)
    } else if (workflowName) {
      const workflows = await getAllWorkflows()
      workflow = workflows.find(w => w.name === workflowName)
    } else {
      return NextResponse.json({ error: "workflowId o name requerido" }, { status: 400 })
    }
    
    if (!workflow) {
      return NextResponse.json({ error: "Workflow no encontrado" }, { status: 404 })
    }
    
    const triggerNode = workflow.nodes.find(n => n.type === "trigger" && n.name === "Webhook")
    if (!triggerNode) {
      return NextResponse.json({ error: "Workflow no tiene trigger Webhook" }, { status: 400 })
    }
    
    const input = {
      body,
      headers,
      query: Object.fromEntries(searchParams.entries()),
      method: request.method,
      url: request.url
    }
    
    const result = await executeWorkflow(workflow, input)
    
    return NextResponse.json({
      success: result.status === "success",
      executionId: result.id,
      result: result.result
    }, { status: result.status === "success" ? 200 : 500 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  return POST(request)
}

