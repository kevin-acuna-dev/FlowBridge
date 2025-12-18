import { NextRequest, NextResponse } from "next/server"
import { getWorkflowById } from "@/lib/storage"
import { executeWorkflow } from "@/lib/workflow-executor"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const workflowId = params.id
    
    const body = await request.json().catch(() => ({}))
    const headers = Object.fromEntries(request.headers.entries())
    const searchParams = request.nextUrl.searchParams
    
    const workflow = await getWorkflowById(workflowId)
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

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  return POST(request, { params })
}

