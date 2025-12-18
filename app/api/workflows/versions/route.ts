import { NextRequest, NextResponse } from "next/server"
import { getWorkflowVersions, saveWorkflowVersion, getWorkflowVersion, restoreWorkflowVersion } from "@/lib/workflow-versions"
import { getWorkflowById } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const workflowId = searchParams.get("workflowId")
    const version = searchParams.get("version")
    
    if (!workflowId) {
      return NextResponse.json({ error: "workflowId requerido" }, { status: 400 })
    }
    
    if (version) {
      const versionData = await getWorkflowVersion(workflowId, parseInt(version))
      if (!versionData) {
        return NextResponse.json({ error: "Versión no encontrada" }, { status: 404 })
      }
      return NextResponse.json(versionData)
    }
    
    const versions = await getWorkflowVersions(workflowId)
    return NextResponse.json(versions)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { workflowId, description } = body
    
    if (!workflowId) {
      return NextResponse.json({ error: "workflowId requerido" }, { status: 400 })
    }
    
    const workflow = await getWorkflowById(workflowId)
    if (!workflow) {
      return NextResponse.json({ error: "Workflow no encontrado" }, { status: 404 })
    }
    
    const version = await saveWorkflowVersion(workflow, description)
    return NextResponse.json(version, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { workflowId, version } = body
    
    if (!workflowId || !version) {
      return NextResponse.json({ error: "workflowId y version requeridos" }, { status: 400 })
    }
    
    const restored = await restoreWorkflowVersion(workflowId, version)
    if (!restored) {
      return NextResponse.json({ error: "Versión no encontrada" }, { status: 404 })
    }
    
    return NextResponse.json(restored)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

