import { NextRequest, NextResponse } from "next/server"
import { getExecutionLogs } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const workflowId = searchParams.get("workflowId")
    const limit = parseInt(searchParams.get("limit") || "50")
    const offset = parseInt(searchParams.get("offset") || "0")
    const status = searchParams.get("status")
    const search = searchParams.get("search")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    
    let logs = await getExecutionLogs(workflowId || undefined)
    
    // Filtrar por status
    if (status) {
      logs = logs.filter(log => log.status === status)
    }
    
    // Filtrar por búsqueda
    if (search) {
      const searchLower = search.toLowerCase()
      logs = logs.filter(log => 
        log.id.toLowerCase().includes(searchLower) ||
        log.workflowId?.toLowerCase().includes(searchLower) ||
        log.error?.toLowerCase().includes(searchLower)
      )
    }
    
    // Filtrar por fecha
    if (startDate) {
      logs = logs.filter(log => new Date(log.startedAt) >= new Date(startDate))
    }
    if (endDate) {
      logs = logs.filter(log => new Date(log.startedAt) <= new Date(endDate))
    }
    
    // Ordenar por fecha más reciente
    logs.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
    
    // Paginación
    const total = logs.length
    const paginated = logs.slice(offset, offset + limit)
    
    return NextResponse.json({
      logs: paginated,
      total,
      limit,
      offset,
      hasMore: offset + limit < total
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

