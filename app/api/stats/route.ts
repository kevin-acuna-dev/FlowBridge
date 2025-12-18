import { NextRequest, NextResponse } from "next/server"
import { getAllWorkflows, getExecutionLogs } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    const workflows = await getAllWorkflows()
    const allLogs = await getExecutionLogs()
    
    const totalWorkflows = workflows.length
    const activeWorkflows = workflows.filter(w => w.status === "active").length
    const totalExecutions = allLogs.length
    const successfulExecutions = allLogs.filter(l => l.status === "success").length
    const failedExecutions = allLogs.filter(l => l.status === "error").length
    const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions * 100).toFixed(1) : "0"
    
    const avgDuration = allLogs.length > 0
      ? Math.round(allLogs.reduce((sum, log) => sum + (log.duration || 0), 0) / allLogs.length)
      : 0
    
    const executionsByDay: Record<string, number> = {}
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - i)
      return date.toISOString().split('T')[0]
    }).reverse()
    
    last7Days.forEach(day => {
      executionsByDay[day] = allLogs.filter(log => {
        const logDate = new Date(log.startedAt).toISOString().split('T')[0]
        return logDate === day
      }).length
    })
    
    const topWorkflows = workflows
      .map(w => {
        const workflowLogs = allLogs.filter(l => l.workflowId === w.id)
        return {
          id: w.id,
          name: w.name,
          executions: workflowLogs.length,
          successRate: workflowLogs.length > 0
            ? (workflowLogs.filter(l => l.status === "success").length / workflowLogs.length * 100).toFixed(1)
            : "0"
        }
      })
      .sort((a, b) => b.executions - a.executions)
      .slice(0, 5)
    
    return NextResponse.json({
      totalWorkflows,
      activeWorkflows,
      totalExecutions,
      successfulExecutions,
      failedExecutions,
      successRate,
      avgDuration,
      executionsByDay,
      topWorkflows
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

