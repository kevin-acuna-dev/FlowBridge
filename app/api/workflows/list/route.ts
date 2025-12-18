import { NextRequest, NextResponse } from "next/server"
import { getAllWorkflows } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    const workflows = await getAllWorkflows()
    const simplified = workflows.map(w => ({
      id: w.id,
      name: w.name,
      description: w.description,
      status: w.status,
      nodeCount: w.nodes.length,
      connectionCount: w.connections.length,
      updatedAt: w.updatedAt,
      createdAt: w.createdAt
    }))
    
    return NextResponse.json(simplified)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

