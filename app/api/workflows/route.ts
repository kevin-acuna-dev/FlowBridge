import { NextRequest, NextResponse } from "next/server"
import { getAllWorkflows, saveWorkflow, getWorkflowById, deleteWorkflow } from "@/lib/storage"
import { Workflow } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")
    
    if (id) {
      const workflow = await getWorkflowById(id)
      if (!workflow) {
        return NextResponse.json({ error: "Workflow no encontrado" }, { status: 404 })
      }
      return NextResponse.json(workflow)
    }
    
    const workflows = await getAllWorkflows()
    return NextResponse.json(workflows)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, nodes, connections } = body
    
    if (!name || !nodes || !Array.isArray(nodes)) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
    }
    
    const workflow: Workflow = {
      id: body.id || `workflow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      description: description || "",
      nodes: nodes.map((n: any) => ({
        id: n.id,
        type: n.type,
        name: n.name,
        x: n.x,
        y: n.y,
        color: n.color,
        config: n.config || {}
      })),
      connections: connections || [],
      createdAt: body.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: body.status || "inactive"
    }
    
    const saved = await saveWorkflow(workflow)
    return NextResponse.json(saved, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, description, nodes, connections, status } = body
    
    if (!id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 })
    }
    
    const existing = await getWorkflowById(id)
    if (!existing) {
      return NextResponse.json({ error: "Workflow no encontrado" }, { status: 404 })
    }
    
    const workflow: Workflow = {
      ...existing,
      name: name || existing.name,
      description: description !== undefined ? description : existing.description,
      nodes: nodes || existing.nodes,
      connections: connections || existing.connections,
      status: status || existing.status,
      updatedAt: new Date().toISOString()
    }
    
    const saved = await saveWorkflow(workflow)
    return NextResponse.json(saved)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")
    
    if (!id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 })
    }
    
    const deleted = await deleteWorkflow(id)
    if (!deleted) {
      return NextResponse.json({ error: "Workflow no encontrado" }, { status: 404 })
    }
    
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

