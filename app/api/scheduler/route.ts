import { NextRequest, NextResponse } from "next/server"
import { getAllWorkflows, getWorkflowById } from "@/lib/storage"
import { executeWorkflow } from "@/lib/workflow-executor"

const scheduledJobs = new Map<string, NodeJS.Timeout>()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { workflowId, action, schedule } = body
    
    if (!workflowId) {
      return NextResponse.json({ error: "workflowId requerido" }, { status: 400 })
    }
    
    const workflow = await getWorkflowById(workflowId)
    if (!workflow) {
      return NextResponse.json({ error: "Workflow no encontrado" }, { status: 404 })
    }
    
    if (action === "start") {
      if (scheduledJobs.has(workflowId)) {
        clearInterval(scheduledJobs.get(workflowId)!)
      }
      
      let interval = 60000
      if (schedule === "hourly") interval = 3600000
      else if (schedule === "daily") interval = 86400000
      else if (schedule === "weekly") interval = 604800000
      
      const job = setInterval(async () => {
        try {
          await executeWorkflow(workflow, { scheduled: true, timestamp: new Date().toISOString() })
        } catch (error) {
          console.error(`Error ejecutando workflow programado ${workflowId}:`, error)
        }
      }, interval)
      
      scheduledJobs.set(workflowId, job)
      
      return NextResponse.json({ 
        success: true, 
        message: "Workflow programado iniciado",
        schedule,
        interval 
      })
    } else if (action === "stop") {
      if (scheduledJobs.has(workflowId)) {
        clearInterval(scheduledJobs.get(workflowId)!)
        scheduledJobs.delete(workflowId)
        return NextResponse.json({ success: true, message: "Workflow programado detenido" })
      }
      return NextResponse.json({ error: "Workflow no está programado" }, { status: 400 })
    }
    
    return NextResponse.json({ error: "Acción inválida" }, { status: 400 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const workflowId = searchParams.get("workflowId")
    
    if (workflowId) {
      const isScheduled = scheduledJobs.has(workflowId)
      return NextResponse.json({ scheduled: isScheduled })
    }
    
    const scheduled = Array.from(scheduledJobs.keys())
    return NextResponse.json({ scheduled })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

