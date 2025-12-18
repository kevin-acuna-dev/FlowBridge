import { NextRequest, NextResponse } from "next/server"
import { getWorkflowById } from "@/lib/storage"
import { executeWorkflow } from "@/lib/workflow-executor"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { workflowId, input, debug, breakpoints } = body
    
    if (!workflowId) {
      return NextResponse.json({ error: "workflowId requerido" }, { status: 400 })
    }
    
    const workflow = await getWorkflowById(workflowId)
    if (!workflow) {
      return NextResponse.json({ error: "Workflow no encontrado" }, { status: 404 })
    }
    
    if (workflow.status === "running") {
      return NextResponse.json({ error: "Workflow ya está en ejecución" }, { status: 409 })
    }
    
    const result = await executeWorkflow(workflow, input, { debug, breakpoints: breakpoints || [] })
    
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

