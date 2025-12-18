"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ToastContainer } from "@/components/ui/toast"
import { CodeEditor } from "@/components/ui/code-editor"
import { credentialTypes } from "@/lib/credentials"
import { parseVariables, extractVariableNames } from "@/lib/variables"
import { workflowTemplates } from "@/lib/workflow-templates"
import { nodeSchemas } from "@/lib/json-schema"
import { 
  Play, 
  Save, 
  Plus, 
  Settings, 
  Zap, 
  Database, 
  Webhook, 
  Mail, 
  FileText, 
  Code, 
  GitBranch,
  Cloud,
  Server,
  MessageSquare,
  ShoppingCart,
  CreditCard,
  BarChart3,
  X,
  MoreVertical,
  Search,
  CheckCircle2,
  Circle,
  Loader2,
  History,
  AlertCircle,
  CheckCircle,
  Network,
  Filter,
  ArrowRightLeft,
  Clock,
  Activity,
  Download,
  Upload,
  Copy,
  Trash2,
  FolderOpen,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  RotateCw,
  FileJson,
  Layers,
  Variable,
  HelpCircle,
  Sparkles,
  BookOpen,
  TrendingUp,
  Bug
} from "lucide-react"

interface Node {
  id: string
  type: string
  name: string
  x: number
  y: number
  icon: React.ReactNode
  color: string
  config?: Record<string, any>
}

interface Connection {
  id: string
  from: string
  to: string
}

export default function IntegracionesPage() {
  const [workflowId, setWorkflowId] = useState<string | null>(null)
  const [workflowName, setWorkflowName] = useState("Nuevo Workflow")
  const [nodes, setNodes] = useState<Node[]>([
    { id: "1", type: "trigger", name: "Webhook", x: 100, y: 200, icon: <Webhook className="h-5 w-5" />, color: "bg-blue-500" },
    { id: "2", type: "action", name: "Base de Datos", x: 400, y: 200, icon: <Database className="h-5 w-5" />, color: "bg-green-500" },
  ])
  const [connections, setConnections] = useState<Connection[]>([
    { id: "conn-1", from: "1", to: "2" }
  ])
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [draggedNode, setDraggedNode] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [saving, setSaving] = useState(false)
  const [executing, setExecuting] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [showLogs, setShowLogs] = useState(false)
  const [logs, setLogs] = useState<any[]>([])
  const [logsTotal, setLogsTotal] = useState(0)
  const [logsOffset, setLogsOffset] = useState(0)
  const [logsLimit] = useState(20)
  const [logsStatusFilter, setLogsStatusFilter] = useState<string>("")
  const [logsSearch, setLogsSearch] = useState("")
  const [lastExecution, setLastExecution] = useState<any>(null)
  const [showConfigDialog, setShowConfigDialog] = useState(false)
  const [showCodeDialog, setShowCodeDialog] = useState(false)
  const [testingNode, setTestingNode] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)
  const [nodeConfig, setNodeConfig] = useState<Record<string, any>>({})
  const [draggedNodeType, setDraggedNodeType] = useState<typeof allNodeTypes[0] | null>(null)
  const [dragPreview, setDragPreview] = useState({ x: 0, y: 0, visible: false })
  const [searchQuery, setSearchQuery] = useState("")
  const [toasts, setToasts] = useState<Array<{ id: string; title: string; description?: string; variant?: "success" | "error" | "info" | "warning" }>>([])
  const [showWorkflowsDialog, setShowWorkflowsDialog] = useState(false)
  const [workflowsList, setWorkflowsList] = useState<any[]>([])
  const [canvasZoom, setCanvasZoom] = useState(1)
  const [canvasPan, setCanvasPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [panStart, setPanStart] = useState({ x: 0, y: 0 })
  const [history, setHistory] = useState<Array<{ nodes: Node[], connections: Connection[] }>>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [credentials, setCredentials] = useState<any[]>([])
  const [showCredentialsDialog, setShowCredentialsDialog] = useState(false)
  const [selectedCredentialType, setSelectedCredentialType] = useState<string>("")
  const [credentialForm, setCredentialForm] = useState<Record<string, any>>({})
  const [newCredentialName, setNewCredentialName] = useState("")
  const [variables, setVariables] = useState<any[]>([])
  const [showVariablesDialog, setShowVariablesDialog] = useState(false)
  const [newVariable, setNewVariable] = useState({ name: "", value: "", type: "string" as const, description: "" })
  const [showTemplatesDialog, setShowTemplatesDialog] = useState(false)
  const [showStats, setShowStats] = useState(false)
  const [stats, setStats] = useState<any>(null)
  const [isScheduled, setIsScheduled] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)

  const allNodeTypes = [
    { type: "trigger", name: "Webhook", icon: <Webhook className="h-4 w-4" />, color: "bg-blue-500", description: "Recibe peticiones HTTP" },
    { type: "trigger", name: "Email", icon: <Mail className="h-4 w-4" />, color: "bg-blue-500", description: "Trigger por correo" },
    { type: "trigger", name: "Programado", icon: <Zap className="h-4 w-4" />, color: "bg-blue-500", description: "Ejecución programada" },
    { type: "action", name: "Base de Datos", icon: <Database className="h-4 w-4" />, color: "bg-green-500", description: "Operaciones DB" },
    { type: "action", name: "API REST", icon: <Code className="h-4 w-4" />, color: "bg-green-500", description: "Llamada API" },
    { type: "action", name: "Email", icon: <Mail className="h-4 w-4" />, color: "bg-green-500", description: "Enviar correo" },
    { type: "action", name: "Archivo", icon: <FileText className="h-4 w-4" />, color: "bg-green-500", description: "Operaciones archivo" },
    { type: "action", name: "Cloud Storage", icon: <Cloud className="h-4 w-4" />, color: "bg-green-500", description: "Almacenamiento" },
    { type: "action", name: "Servidor", icon: <Server className="h-4 w-4" />, color: "bg-green-500", description: "Comandos servidor" },
    { type: "action", name: "Chat", icon: <MessageSquare className="h-4 w-4" />, color: "bg-green-500", description: "Mensajería" },
    { type: "action", name: "E-commerce", icon: <ShoppingCart className="h-4 w-4" />, color: "bg-green-500", description: "Tienda online" },
    { type: "action", name: "Pagos", icon: <CreditCard className="h-4 w-4" />, color: "bg-green-500", description: "Procesar pagos" },
    { type: "action", name: "Analytics", icon: <BarChart3 className="h-4 w-4" />, color: "bg-green-500", description: "Análisis datos" },
    { type: "transform", name: "Transformar Datos", icon: <ArrowRightLeft className="h-4 w-4" />, color: "bg-purple-500", description: "Transforma formato de datos" },
    { type: "transform", name: "Filtrar", icon: <Filter className="h-4 w-4" />, color: "bg-purple-500", description: "Filtra datos por condiciones" },
    { type: "transform", name: "Interpretar", icon: <Code className="h-4 w-4" />, color: "bg-purple-500", description: "Ejecuta código personalizado" },
    { type: "logic", name: "Si/Entonces", icon: <GitBranch className="h-4 w-4" />, color: "bg-orange-500", description: "Condicional If/Else" },
    { type: "logic", name: "Loop", icon: <Layers className="h-4 w-4" />, color: "bg-orange-500", description: "Iterar sobre datos" },
    { type: "logic", name: "Manejo de Errores", icon: <AlertCircle className="h-4 w-4" />, color: "bg-red-500", description: "Try/Catch" },
  ]

  const filteredNodeTypes = allNodeTypes.filter(nt => 
    searchQuery === "" || 
    nt.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    nt.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const nodeTypes = filteredNodeTypes

  const handleAddNode = (nodeType: typeof allNodeTypes[0]) => {
    const newId = Date.now().toString()
    const newNode: Node = {
      id: newId,
      type: nodeType.type,
      name: nodeType.name,
      x: 300 + Math.random() * 200,
      y: 200 + Math.random() * 200,
      icon: nodeType.icon,
      color: nodeType.color
    }
    setNodes([...nodes, newNode])
  }

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      })
    }
  }

  const handleConnectionStart = (nodeId: string) => {
    setConnectingFrom(nodeId)
  }

  const handleConnectionEnd = (nodeId: string) => {
    if (connectingFrom && connectingFrom !== nodeId) {
      const newConnection: Connection = {
        id: `conn-${Date.now()}`,
        from: connectingFrom,
        to: nodeId
      }
      if (!connections.some(c => c.from === connectingFrom && c.to === nodeId)) {
        setConnections([...connections, newConnection])
      }
    }
    setConnectingFrom(null)
  }

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation()
    if (e.altKey || e.button === 1) return
    
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return
    
    setDraggedNode(nodeId)
    const nodeScreenX = node.x * canvasZoom + canvasPan.x
    const nodeScreenY = node.y * canvasZoom + canvasPan.y
    setDragOffset({
      x: e.clientX - nodeScreenX,
      y: e.clientY - nodeScreenY
    })
  }

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!draggedNode) return
    
    setNodes(prevNodes =>
      prevNodes.map(node =>
        node.id === draggedNode
          ? { ...node, x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y }
          : node
      )
    )
  }, [draggedNode, dragOffset])

  const handleMouseUp = useCallback(() => {
    setDraggedNode(null)
  }, [])

  useEffect(() => {
    if (draggedNode) {
      window.addEventListener("mousemove", handleMouseMove)
      window.addEventListener("mouseup", handleMouseUp)
      return () => {
        window.removeEventListener("mousemove", handleMouseMove)
        window.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [draggedNode, handleMouseMove, handleMouseUp])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (connectingFrom && canvasRef.current && !canvasRef.current.contains(e.target as HTMLElement)) {
        setConnectingFrom(null)
      }
    }
    window.addEventListener("click", handleClickOutside)
    return () => window.removeEventListener("click", handleClickOutside)
  }, [connectingFrom])

  const getNodePosition = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId)
    return node ? { x: node.x, y: node.y } : { x: 0, y: 0 }
  }

  const getConnectionCount = (nodeId: string) => {
    return connections.filter(c => c.from === nodeId || c.to === nodeId).length
  }

  const handleSaveWorkflow = async () => {
    if (!workflowName.trim()) {
      alert("Por favor ingresa un nombre para el workflow")
      return
    }

    setSaving(true)
    try {
      const workflowData = {
        id: workflowId,
        name: workflowName,
        nodes: nodes.map(n => ({
          id: n.id,
          type: n.type,
          name: n.name,
          x: n.x,
          y: n.y,
          color: n.color,
          config: n.config || {}
        })),
        connections
      }

      const method = workflowId ? "PUT" : "POST"
      const response = await fetch("/api/workflows", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workflowData)
      })

      if (!response.ok) {
        throw new Error("Error al guardar")
      }

      const saved = await response.json()
      setWorkflowId(saved.id)
      setShowSaveDialog(false)
      addToast("Workflow guardado", "El workflow se ha guardado correctamente", "success")
      saveToHistory()
      await saveVersion("Guardado automático")
    } catch (error: any) {
      addToast("Error al guardar", error.message || "Error desconocido", "error")
    } finally {
      setSaving(false)
    }
  }

  const handleExecuteWorkflow = async () => {
    if (!workflowId) {
      addToast("Error", "Primero guarda el workflow", "error")
      return
    }

    setExecuting(true)
    try {
      const response = await fetch("/api/workflows/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workflowId, input: {} })
      })

      if (!response.ok) {
        throw new Error("Error al ejecutar")
      }

      const result = await response.json()
      setLastExecution(result)
      await loadLogs()
      addToast(
        "Ejecución completada",
        `Workflow ejecutado ${result.status === "success" ? "exitosamente" : "con errores"}`,
        result.status === "success" ? "success" : "error"
      )
    } catch (error: any) {
      addToast("Error al ejecutar", error.message, "error")
    } finally {
      setExecuting(false)
    }
  }

  const addToast = (title: string, description?: string, variant: "success" | "error" | "info" | "warning" = "info") => {
    const id = Date.now().toString()
    setToasts(prev => [...prev, { id, title, description, variant }])
  }

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  const saveToHistory = () => {
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push({ nodes: [...nodes], connections: [...connections] })
    if (newHistory.length > 50) newHistory.shift()
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1]
      setNodes(prevState.nodes)
      setConnections(prevState.connections)
      setHistoryIndex(historyIndex - 1)
      addToast("Deshacer", "Cambio revertido", "info")
    }
  }

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1]
      setNodes(nextState.nodes)
      setConnections(nextState.connections)
      setHistoryIndex(historyIndex + 1)
      addToast("Rehacer", "Cambio restaurado", "info")
    }
  }

  const handleDuplicateNode = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return

    const { icon, ...nodeWithoutIcon } = node
    const newNode: Node = {
      ...nodeWithoutIcon,
      id: Date.now().toString(),
      x: node.x + 50,
      y: node.y + 50,
      icon: node.icon
    }
    setNodes([...nodes, newNode])
    addToast("Nodo duplicado", `Se ha duplicado ${node.name}`, "success")
    saveToHistory()
  }

  const handleExportWorkflow = () => {
    try {
      const exportData = {
        name: workflowName,
        version: "1.0.0",
        nodes: nodes.map(({ icon, ...node }) => node),
        connections,
        exportedAt: new Date().toISOString()
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${workflowName.replace(/\s+/g, "_")}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      addToast("Workflow exportado", "El workflow se ha descargado correctamente", "success")
    } catch (error: any) {
      addToast("Error al exportar", error.message, "error")
    }
  }

  const handleImportWorkflow = async (file: File) => {
    try {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string)
          
          const nodeTypesMap: Record<string, any> = {
            "Webhook": { icon: <Webhook className="h-5 w-5" />, color: "bg-blue-500" },
            "Email": { icon: <Mail className="h-5 w-5" />, color: "bg-blue-500" },
            "Programado": { icon: <Zap className="h-5 w-5" />, color: "bg-blue-500" },
            "Base de Datos": { icon: <Database className="h-5 w-5" />, color: "bg-green-500" },
            "API REST": { icon: <Code className="h-5 w-5" />, color: "bg-green-500" },
            "Archivo": { icon: <FileText className="h-5 w-5" />, color: "bg-green-500" },
            "Cloud Storage": { icon: <Cloud className="h-5 w-5" />, color: "bg-green-500" },
            "Servidor": { icon: <Server className="h-5 w-5" />, color: "bg-green-500" },
            "Chat": { icon: <MessageSquare className="h-5 w-5" />, color: "bg-green-500" },
            "E-commerce": { icon: <ShoppingCart className="h-5 w-5" />, color: "bg-green-500" },
            "Pagos": { icon: <CreditCard className="h-5 w-5" />, color: "bg-green-500" },
            "Analytics": { icon: <BarChart3 className="h-5 w-5" />, color: "bg-green-500" },
            "Transformar Datos": { icon: <ArrowRightLeft className="h-5 w-5" />, color: "bg-purple-500" },
            "Filtrar": { icon: <Filter className="h-5 w-5" />, color: "bg-purple-500" },
            "Interpretar": { icon: <Code className="h-5 w-5" />, color: "bg-purple-500" },
          }

          const nodesWithIcons = (data.nodes || []).map((n: any) => ({
            ...n,
            icon: nodeTypesMap[n.name]?.icon || <Code className="h-5 w-5" />,
            color: nodeTypesMap[n.name]?.color || "bg-gray-500"
          }))

          setNodes(nodesWithIcons)
          setConnections(data.connections || [])
          setWorkflowName(data.name || "Workflow Importado")
          addToast("Workflow importado", "El workflow se ha cargado correctamente", "success")
          saveToHistory()
        } catch (error) {
          addToast("Error al importar", "Archivo inválido", "error")
        }
      }
      reader.onerror = () => addToast("Error al importar", "Error al leer el archivo", "error")
      reader.readAsText(file)
    } catch (error: any) {
      addToast("Error al importar", error.message, "error")
    }
  }

  const loadCredentials = async () => {
    try {
      const response = await fetch("/api/credentials")
      if (response.ok) {
        const data = await response.json()
        setCredentials(data)
      }
    } catch (error) {
      console.error("Error cargando credenciales:", error)
    }
  }

  const loadVariables = async () => {
    try {
      const response = await fetch("/api/variables")
      if (response.ok) {
        const data = await response.json()
        setVariables(data)
      }
    } catch (error) {
      console.error("Error cargando variables:", error)
    }
  }

  const loadWorkflows = async () => {
    try {
      const response = await fetch("/api/workflows/list")
      if (response.ok) {
        const data = await response.json()
        setWorkflowsList(data)
      }
    } catch (error) {
      console.error("Error cargando workflows:", error)
    }
  }

  const loadWorkflow = async (id: string) => {
    try {
      const response = await fetch(`/api/workflows?id=${id}`)
      if (response.ok) {
        const workflow = await response.json()
        
        const nodeTypesMap: Record<string, any> = {
          "Webhook": { icon: <Webhook className="h-5 w-5" />, color: "bg-blue-500" },
          "Email": { icon: <Mail className="h-5 w-5" />, color: "bg-blue-500" },
          "Programado": { icon: <Zap className="h-5 w-5" />, color: "bg-blue-500" },
          "Base de Datos": { icon: <Database className="h-5 w-5" />, color: "bg-green-500" },
          "API REST": { icon: <Code className="h-5 w-5" />, color: "bg-green-500" },
          "Archivo": { icon: <FileText className="h-5 w-5" />, color: "bg-green-500" },
          "Cloud Storage": { icon: <Cloud className="h-5 w-5" />, color: "bg-green-500" },
          "Servidor": { icon: <Server className="h-5 w-5" />, color: "bg-green-500" },
          "Chat": { icon: <MessageSquare className="h-5 w-5" />, color: "bg-green-500" },
          "E-commerce": { icon: <ShoppingCart className="h-5 w-5" />, color: "bg-green-500" },
          "Pagos": { icon: <CreditCard className="h-5 w-5" />, color: "bg-green-500" },
          "Analytics": { icon: <BarChart3 className="h-5 w-5" />, color: "bg-green-500" },
          "Transformar Datos": { icon: <ArrowRightLeft className="h-5 w-5" />, color: "bg-purple-500" },
          "Filtrar": { icon: <Filter className="h-5 w-5" />, color: "bg-purple-500" },
          "Interpretar": { icon: <Code className="h-5 w-5" />, color: "bg-purple-500" },
        }

        const nodesWithIcons = workflow.nodes.map((n: any) => ({
          ...n,
          icon: nodeTypesMap[n.name]?.icon || <Code className="h-5 w-5" />,
          color: nodeTypesMap[n.name]?.color || "bg-gray-500"
        }))

        setNodes(nodesWithIcons)
        setConnections(workflow.connections || [])
        setWorkflowId(workflow.id)
        setWorkflowName(workflow.name)
        setShowWorkflowsDialog(false)
        addToast("Workflow cargado", `Se ha cargado ${workflow.name}`, "success")
        saveToHistory()
      }
    } catch (error: any) {
      addToast("Error al cargar", error.message, "error")
    }
  }

  const deleteWorkflow = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este workflow?")) return

    try {
      const response = await fetch(`/api/workflows?id=${id}`, { method: "DELETE" })
      if (response.ok) {
        await loadWorkflows()
        addToast("Workflow eliminado", "El workflow se ha eliminado correctamente", "success")
      }
    } catch (error: any) {
      addToast("Error al eliminar", error.message, "error")
    }
  }

  const validateAndExecute = async () => {
    const { validateWorkflow } = await import("@/lib/workflow-utils")
    const validation = validateWorkflow(nodes, connections)

    if (!validation.valid) {
      addToast("Workflow inválido", validation.errors.join("; "), "error")
      return
    }

    if (validation.warnings.length > 0) {
      const proceed = confirm(`Advertencias:\n${validation.warnings.join("\n")}\n\n¿Deseas continuar?`)
      if (!proceed) return
    }

    if (!workflowId) {
      addToast("Error", "Primero guarda el workflow", "error")
      return
    }

    await handleExecuteWorkflow()
  }

  const loadLogs = async (reset = false) => {
    try {
      const offset = reset ? 0 : logsOffset
      const params = new URLSearchParams({
        workflowId: workflowId || "",
        limit: logsLimit.toString(),
        offset: offset.toString()
      })
      if (logsStatusFilter) params.append("status", logsStatusFilter)
      if (logsSearch) params.append("search", logsSearch)
      
      const response = await fetch(`/api/logs?${params}`)
      if (response.ok) {
        const data = await response.json()
        setLogs(data.logs || data)
        setLogsTotal(data.total || data.length)
        if (reset) setLogsOffset(0)
      }
    } catch (error) {
      console.error("Error cargando logs:", error)
    }
  }

  useEffect(() => {
    if (showLogs) {
      loadLogs(true)
    }
  }, [showLogs, workflowId, logsStatusFilter, logsSearch])

  useEffect(() => {
    if (workflowId) {
      fetch(`/api/scheduler?workflowId=${workflowId}`)
        .then(res => res.json())
        .then(data => setIsScheduled(data.scheduled || false))
        .catch(() => setIsScheduled(false))
    }
  }, [workflowId])

  const handleSaveNodeConfig = () => {
    if (!selectedNode) return
    
    setNodes(nodes.map(n => 
      n.id === selectedNode 
        ? { ...n, config: nodeConfig }
        : n
    ))
    setShowConfigDialog(false)
    setTestResult(null)
  }

  const handleTestNode = async () => {
    if (!selectedNode) return
    
    const node = nodes.find(n => n.id === selectedNode)
    if (!node) return
    
    setTestingNode(true)
    setTestResult(null)
    
    try {
      const { icon, ...nodeWithoutIcon } = node
      const nodeToSend = {
        ...nodeWithoutIcon,
        config: nodeConfig
      }
      
      const response = await fetch("/api/nodes/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          node: nodeToSend,
          input: {}
        })
      })
      
      const result = await response.json()
      setTestResult(result)
    } catch (error: any) {
      setTestResult({ success: false, error: error.message })
    } finally {
      setTestingNode(false)
    }
  }

  const generateNodeCode = () => {
    const node = nodes.find(n => n.id === selectedNode)
    if (!node) return ""
    
    const config = node.config || {}
    
    switch (node.name) {
      case "API REST":
        return `async function executeAPIREST() {
  const response = await fetch("${config.url || "https://api.example.com/endpoint"}", {
    method: "${config.method || "GET"}",
    headers: ${JSON.stringify(config.headers || {}, null, 2)},
    ${config.body ? `body: ${config.body},` : ""}
  });
  return await response.json();
}`
      
      case "Base de Datos":
        return `async function executeDatabase() {
  const query = "${config.query || "SELECT * FROM table"}";
  const result = await db.${config.operation || "query"}(query);
  return result;
}`
      
      case "Email":
        return `async function sendEmail() {
  await email.send({
    to: "${config.to || ""}",
    subject: "${config.subject || ""}",
    body: ${JSON.stringify(config.body || "")}
  });
}`
      
      default:
        return `// Código para nodo: ${node.name}
// Configuración: ${JSON.stringify(config, null, 2)}`
    }
  }

  const renderNodeConfig = () => {
    const node = nodes.find(n => n.id === selectedNode)
    if (!node) return null

    switch (node.name) {
      case "Webhook":
        const webhookUrl = workflowId ? `${typeof window !== 'undefined' ? window.location.origin : ''}/api/webhook/${workflowId}` : ""
        return (
          <>
            {workflowId && (
              <div className="space-y-2 mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
                <Label className="text-sm font-semibold text-blue-900">URL del Webhook</Label>
                <div className="flex items-center gap-2">
                  <Input
                    readOnly
                    value={webhookUrl}
                    className="font-mono text-xs bg-white"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(webhookUrl)
                      addToast("URL copiada", "La URL del webhook se ha copiado al portapapeles", "success")
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-blue-700">
                  Esta URL es única para este workflow. Úsala para recibir peticiones HTTP.
                </p>
              </div>
            )}
            {!workflowId && (
              <div className="space-y-2 mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-xs text-yellow-800">
                  Guarda el workflow para generar la URL única del webhook
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label>Método HTTP</Label>
              <select
                value={nodeConfig.method || "POST"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, method: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Secret (opcional)</Label>
              <Input
                type="password"
                value={nodeConfig.secret || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, secret: e.target.value })}
                placeholder="Secret para validar el webhook"
              />
            </div>
          </>
        )
      
      case "API REST":
        const apiCredentials = credentials.filter(c => c.type === "API REST")
        return (
          <>
            <div className="space-y-2">
              <Label>Credenciales</Label>
              <select
                value={nodeConfig.credentialId || ""}
                onChange={(e) => {
                  if (e.target.value === "__new__") {
                    setSelectedCredentialType("API REST")
                    setShowCredentialsDialog(true)
                  } else {
                    setNodeConfig({ ...nodeConfig, credentialId: e.target.value })
                  }
                }}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Sin credenciales</option>
                {apiCredentials.map(cred => (
                  <option key={cred.id} value={cred.id}>{cred.name}</option>
                ))}
                <option value="__new__">+ Crear nueva credencial</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>URL</Label>
              <Input
                value={nodeConfig.url || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, url: e.target.value })}
                placeholder="https://api.example.com/endpoint"
              />
            </div>
            <div className="space-y-2">
              <Label>Método HTTP</Label>
              <select
                value={nodeConfig.method || "GET"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, method: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Headers (JSON)</Label>
              <Textarea
                value={nodeConfig.headers ? JSON.stringify(nodeConfig.headers, null, 2) : "{}"}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value)
                    setNodeConfig({ ...nodeConfig, headers: parsed })
                  } catch {}
                }}
                placeholder='{"Content-Type": "application/json"}'
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-2">
              <Label>Body (JSON)</Label>
              <Textarea
                value={nodeConfig.body || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, body: e.target.value })}
                placeholder='{"key": "value"}'
                className="font-mono text-xs"
              />
            </div>
            <div className="pt-4 border-t">
              <div className="flex items-center gap-2 mb-3">
                <Network className="h-4 w-4 text-gray-600" />
                <Label className="text-sm font-semibold">Configuración de Proxy</Label>
              </div>
              <div className="space-y-2 pl-6">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={nodeConfig.useProxy || false}
                    onChange={(e) => setNodeConfig({ ...nodeConfig, useProxy: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  <Label className="text-xs">Usar Proxy</Label>
                </div>
                {nodeConfig.useProxy && (
                  <>
                    <div className="space-y-1">
                      <Label className="text-xs">URL del Proxy</Label>
                      <Input
                        value={nodeConfig.proxyUrl || ""}
                        onChange={(e) => setNodeConfig({ ...nodeConfig, proxyUrl: e.target.value })}
                        placeholder="http://proxy.example.com:8080"
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Usuario (opcional)</Label>
                      <Input
                        value={nodeConfig.proxyUser || ""}
                        onChange={(e) => setNodeConfig({ ...nodeConfig, proxyUser: e.target.value })}
                        placeholder="usuario"
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Contraseña (opcional)</Label>
                      <Input
                        type="password"
                        value={nodeConfig.proxyPass || ""}
                        onChange={(e) => setNodeConfig({ ...nodeConfig, proxyPass: e.target.value })}
                        placeholder="contraseña"
                        className="text-xs"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )
      
      case "Email":
        const emailCredentials = credentials.filter(c => c.type === "Email")
        return (
          <>
            <div className="space-y-2">
              <Label>Credenciales de Email</Label>
              <select
                value={nodeConfig.credentialId || ""}
                onChange={(e) => {
                  if (e.target.value === "__new__") {
                    setSelectedCredentialType("Email")
                    setShowCredentialsDialog(true)
                  } else {
                    setNodeConfig({ ...nodeConfig, credentialId: e.target.value })
                  }
                }}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Sin credenciales</option>
                {emailCredentials.map(cred => (
                  <option key={cred.id} value={cred.id}>{cred.name}</option>
                ))}
                <option value="__new__">+ Crear nueva credencial</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Para</Label>
              <Input
                value={nodeConfig.to || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, to: e.target.value })}
                placeholder="destinatario@email.com"
                type="email"
              />
            </div>
            <div className="space-y-2">
              <Label>Asunto</Label>
              <Input
                value={nodeConfig.subject || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, subject: e.target.value })}
                placeholder="Asunto del correo"
              />
            </div>
            <div className="space-y-2">
              <Label>Cuerpo</Label>
              <Textarea
                value={nodeConfig.body || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, body: e.target.value })}
                placeholder="Contenido del correo"
              />
            </div>
          </>
        )
      
      case "Base de Datos":
        const dbCredentials = credentials.filter(c => c.type === "Base de Datos")
        return (
          <>
            <div className="space-y-2">
              <Label>Credenciales de Base de Datos</Label>
              <select
                value={nodeConfig.credentialId || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, credentialId: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Sin credenciales</option>
                {dbCredentials.map(cred => (
                  <option key={cred.id} value={cred.id}>{cred.name}</option>
                ))}
                <option value="__new__">+ Crear nueva credencial</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Operación</Label>
              <select
                value={nodeConfig.operation || "query"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, operation: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="query">Query</option>
                <option value="insert">Insert</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Query SQL</Label>
              <Textarea
                value={nodeConfig.query || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, query: e.target.value })}
                placeholder="SELECT * FROM table"
                className="font-mono text-xs"
              />
            </div>
          </>
        )
      
      case "Archivo":
        return (
          <>
            <div className="space-y-2">
              <Label>Operación</Label>
              <select
                value={nodeConfig.operation || "write"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, operation: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="write">Escribir</option>
                <option value="read">Leer</option>
                <option value="delete">Eliminar</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Nombre de Archivo</Label>
              <Input
                value={nodeConfig.filename || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, filename: e.target.value })}
                placeholder="output.txt"
              />
            </div>
            <div className="space-y-2">
              <Label>Contenido</Label>
              <Textarea
                value={nodeConfig.content || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, content: e.target.value })}
                placeholder="Contenido del archivo"
              />
            </div>
          </>
        )
      
      case "Cloud Storage":
        const cloudCredentials = credentials.filter(c => c.type === "Cloud Storage")
        return (
          <>
            <div className="space-y-2">
              <Label>Credenciales de Cloud Storage</Label>
              <select
                value={nodeConfig.credentialId || ""}
                onChange={(e) => {
                  if (e.target.value === "__new__") {
                    setSelectedCredentialType("Cloud Storage")
                    setShowCredentialsDialog(true)
                  } else {
                    setNodeConfig({ ...nodeConfig, credentialId: e.target.value })
                  }
                }}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Sin credenciales</option>
                {cloudCredentials.map(cred => (
                  <option key={cred.id} value={cred.id}>{cred.name}</option>
                ))}
                <option value="__new__">+ Crear nueva credencial</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Operación</Label>
              <select
                value={nodeConfig.operation || "upload"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, operation: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="upload">Upload</option>
                <option value="download">Download</option>
                <option value="delete">Delete</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Bucket</Label>
              <Input
                value={nodeConfig.bucket || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, bucket: e.target.value })}
                placeholder="my-bucket"
              />
            </div>
            <div className="space-y-2">
              <Label>Ruta</Label>
              <Input
                value={nodeConfig.path || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, path: e.target.value })}
                placeholder="/files/document.pdf"
              />
            </div>
          </>
        )
      
      case "Servidor":
        return (
          <>
            <div className="space-y-2">
              <Label>Comando</Label>
              <Input
                value={nodeConfig.command || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, command: e.target.value })}
                placeholder="ls -la"
              />
            </div>
          </>
        )
      
      case "Chat":
        const chatCredentials = credentials.filter(c => c.type === "Chat")
        return (
          <>
            <div className="space-y-2">
              <Label>Credenciales de Chat</Label>
              <select
                value={nodeConfig.credentialId || ""}
                onChange={(e) => {
                  if (e.target.value === "__new__") {
                    setSelectedCredentialType("Chat")
                    setShowCredentialsDialog(true)
                  } else {
                    setNodeConfig({ ...nodeConfig, credentialId: e.target.value })
                  }
                }}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Sin credenciales</option>
                {chatCredentials.map(cred => (
                  <option key={cred.id} value={cred.id}>{cred.name}</option>
                ))}
                <option value="__new__">+ Crear nueva credencial</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Canal</Label>
              <Input
                value={nodeConfig.channel || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, channel: e.target.value })}
                placeholder="#general"
              />
            </div>
            <div className="space-y-2">
              <Label>Mensaje</Label>
              <Textarea
                value={nodeConfig.message || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, message: e.target.value })}
                placeholder="Mensaje a enviar"
              />
            </div>
          </>
        )
      
      case "Pagos":
        return (
          <>
            <div className="space-y-2">
              <Label>Monto</Label>
              <Input
                value={nodeConfig.amount || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, amount: parseFloat(e.target.value) || 0 })}
                placeholder="100.00"
                type="number"
              />
            </div>
            <div className="space-y-2">
              <Label>Moneda</Label>
              <Input
                value={nodeConfig.currency || "USD"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, currency: e.target.value })}
                placeholder="USD"
              />
            </div>
          </>
        )
      
      case "Programado":
        return (
          <>
            <div className="space-y-2">
              <Label>Frecuencia</Label>
              <select
                value={nodeConfig.schedule || "daily"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, schedule: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="hourly">Cada hora</option>
                <option value="daily">Diario</option>
                <option value="weekly">Semanal</option>
                <option value="monthly">Mensual</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Cron Expression (opcional)</Label>
              <Input
                value={nodeConfig.cron || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, cron: e.target.value })}
                placeholder="0 0 * * *"
              />
              <p className="text-xs text-gray-500">
                Si se especifica cron, se usará en lugar de la frecuencia
              </p>
            </div>
            {workflowId && (
              <div className="pt-4 border-t mt-4">
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-semibold">Programación</Label>
                  <div className="flex items-center gap-2">
                    {isScheduled ? (
                      <span className="text-xs text-green-600 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Activo
                      </span>
                    ) : (
                      <span className="text-xs text-gray-500">Inactivo</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={async () => {
                      try {
                        const response = await fetch("/api/scheduler", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            workflowId,
                            action: isScheduled ? "stop" : "start",
                            schedule: nodeConfig.schedule || "daily"
                          })
                        })
                        if (response.ok) {
                          const data = await response.json()
                          setIsScheduled(!isScheduled)
                          addToast(
                            isScheduled ? "Programación detenida" : "Programación iniciada",
                            data.message,
                            "success"
                          )
                        }
                      } catch (error: any) {
                        addToast("Error", error.message, "error")
                      }
                    }}
                  >
                    {isScheduled ? "Detener" : "Iniciar"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      try {
                        const response = await fetch(`/api/scheduler?workflowId=${workflowId}`)
                        if (response.ok) {
                          const data = await response.json()
                          setIsScheduled(data.scheduled || false)
                        }
                      } catch (error) {
                        console.error("Error verificando programación:", error)
                      }
                    }}
                  >
                    <Activity className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )
      
      case "Transformar Datos":
        return (
          <>
            <div className="space-y-2">
              <Label>Formato de Entrada</Label>
              <select
                value={nodeConfig.inputFormat || "json"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, inputFormat: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="json">JSON</option>
                <option value="xml">XML</option>
                <option value="csv">CSV</option>
                <option value="text">Texto</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Formato de Salida</Label>
              <select
                value={nodeConfig.outputFormat || "json"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, outputFormat: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="json">JSON</option>
                <option value="xml">XML</option>
                <option value="csv">CSV</option>
                <option value="text">Texto</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Mapeo de Campos (JSON)</Label>
              <Textarea
                value={nodeConfig.fieldMapping ? JSON.stringify(nodeConfig.fieldMapping, null, 2) : "{}"}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value)
                    setNodeConfig({ ...nodeConfig, fieldMapping: parsed })
                  } catch {}
                }}
                placeholder='{"oldField": "newField"}'
                className="font-mono text-xs"
              />
            </div>
          </>
        )
      
      case "Filtrar":
        return (
          <>
            <div className="space-y-2">
              <Label>Condición</Label>
              <select
                value={nodeConfig.condition || "equals"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, condition: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="equals">Igual a</option>
                <option value="contains">Contiene</option>
                <option value="greater">Mayor que</option>
                <option value="less">Menor que</option>
                <option value="regex">Expresión regular</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Campo</Label>
              <Input
                value={nodeConfig.field || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, field: e.target.value })}
                placeholder="campo"
              />
            </div>
            <div className="space-y-2">
              <Label>Valor</Label>
              <Input
                value={nodeConfig.value || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, value: e.target.value })}
                placeholder="valor"
              />
            </div>
          </>
        )
      
      case "Interpretar":
        return (
          <>
            <div className="space-y-2">
              <Label>Lenguaje</Label>
              <select
                value={nodeConfig.language || "javascript"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, language: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="jsonata">JSONata</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Código</Label>
              <Textarea
                value={nodeConfig.code || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, code: e.target.value })}
                placeholder="// Tu código aquí\nreturn data;"
                className="font-mono text-xs min-h-[200px]"
              />
            </div>
            <div className="text-xs text-gray-500">
              El código recibirá la variable <code className="bg-gray-100 px-1 rounded">data</code> con los datos del nodo anterior
            </div>
          </>
        )
      
      case "Si/Entonces":
        return (
          <>
            <div className="space-y-2">
              <Label>Condición</Label>
              <select
                value={nodeConfig.condition || "equals"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, condition: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="equals">Igual a</option>
                <option value="notEquals">Diferente de</option>
                <option value="greater">Mayor que</option>
                <option value="less">Menor que</option>
                <option value="contains">Contiene</option>
                <option value="exists">Existe</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Campo a evaluar</Label>
              <Input
                value={nodeConfig.field || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, field: e.target.value })}
                placeholder="data.status o {{variable}}"
              />
            </div>
            <div className="space-y-2">
              <Label>Valor de comparación</Label>
              <Input
                value={nodeConfig.value || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, value: e.target.value })}
                placeholder="success"
              />
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
              <p className="text-xs text-blue-800">
                <strong>Nota:</strong> Este nodo creará dos rutas: una para cuando la condición sea verdadera (If) y otra para cuando sea falsa (Else).
                Conecta los nodos siguientes a ambas salidas.
              </p>
            </div>
          </>
        )
      
      case "Loop":
        return (
          <>
            <div className="space-y-2">
              <Label>Campo a iterar</Label>
              <Input
                value={nodeConfig.field || ""}
                onChange={(e) => setNodeConfig({ ...nodeConfig, field: e.target.value })}
                placeholder="data.items o {{array}}"
              />
              <p className="text-xs text-gray-500">
                Debe ser un array. Ejemplo: data.items, data.results, etc.
              </p>
            </div>
            <div className="space-y-2">
              <Label>Variable de iteración</Label>
              <Input
                value={nodeConfig.iterationVar || "item"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, iterationVar: e.target.value })}
                placeholder="item"
              />
              <p className="text-xs text-gray-500">
                Nombre de la variable que contendrá cada elemento en la iteración
              </p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
              <p className="text-xs text-blue-800">
                <strong>Nota:</strong> Los nodos conectados después de este se ejecutarán una vez por cada elemento del array.
              </p>
            </div>
          </>
        )
      
      case "Manejo de Errores":
        return (
          <>
            <div className="space-y-2">
              <Label>Estrategia de manejo</Label>
              <select
                value={nodeConfig.strategy || "continue"}
                onChange={(e) => setNodeConfig({ ...nodeConfig, strategy: e.target.value })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="continue">Continuar (ignorar error)</option>
                <option value="retry">Reintentar</option>
                <option value="fallback">Usar valor alternativo</option>
                <option value="stop">Detener workflow</option>
              </select>
            </div>
            {nodeConfig.strategy === "retry" && (
              <div className="space-y-2">
                <Label>Número de reintentos</Label>
                <Input
                  type="number"
                  value={nodeConfig.retries || "3"}
                  onChange={(e) => setNodeConfig({ ...nodeConfig, retries: parseInt(e.target.value) || 3 })}
                  placeholder="3"
                />
              </div>
            )}
            {nodeConfig.strategy === "fallback" && (
              <div className="space-y-2">
                <Label>Valor alternativo (JSON)</Label>
                <Textarea
                  value={nodeConfig.fallbackValue || "{}"}
                  onChange={(e) => setNodeConfig({ ...nodeConfig, fallbackValue: e.target.value })}
                  placeholder='{"error": "fallback"}'
                  className="font-mono text-xs"
                />
              </div>
            )}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
              <p className="text-xs text-blue-800">
                <strong>Nota:</strong> Este nodo capturará errores de los nodos anteriores y aplicará la estrategia seleccionada.
                Conecta un nodo para manejar el caso de error.
              </p>
            </div>
          </>
        )
      
      default:
        return (
          <div className="text-sm text-gray-500">
            Este nodo no requiere configuración adicional
          </div>
        )
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault()
        handleUndo()
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault()
        handleRedo()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [historyIndex, history])

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <header className="border-b bg-white shadow-sm">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-900 rounded flex items-center justify-center">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Pekka Soft</h1>
                <p className="text-xs text-gray-500">Integraciones API</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowSaveDialog(true)}
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Guardar
            </Button>
            <Button 
              size="sm" 
              className="bg-gray-900 hover:bg-gray-800"
              onClick={validateAndExecute}
              disabled={executing || !workflowId}
            >
              {executing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              Ejecutar
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowLogs(!showLogs)}
            >
              <History className="h-4 w-4 mr-2" />
              Logs
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              title="Deshacer (Ctrl+Z)"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              title="Rehacer (Ctrl+Y)"
            >
              <RotateCw className="h-4 w-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { setShowWorkflowsDialog(true); loadWorkflows(); }}>
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Cargar Workflow
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportWorkflow}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => {
                  const input = document.createElement("input")
                  input.type = "file"
                  input.accept = ".json"
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0]
                    if (file) handleImportWorkflow(file)
                  }
                  input.click()
                }}>
                  <Upload className="h-4 w-4 mr-2" />
                  Importar
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="h-4 w-4 mr-2" />
                  Configuración
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-80 border-r bg-gradient-to-b from-white to-gray-50 overflow-y-auto shadow-sm">
          <div className="p-4 border-b bg-white sticky top-0 z-10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar integraciones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>
            {searchQuery && (
              <div className="mt-2 text-xs text-gray-500">
                {filteredNodeTypes.length} resultado{filteredNodeTypes.length !== 1 ? "s" : ""}
              </div>
            )}
          </div>

          <Tabs defaultValue="triggers" className="p-4">
            <TabsList className="grid w-full grid-cols-4 mb-4">
              <TabsTrigger value="triggers">Triggers</TabsTrigger>
              <TabsTrigger value="actions">Acciones</TabsTrigger>
              <TabsTrigger value="transform">Transformar</TabsTrigger>
              <TabsTrigger value="logic">Lógica</TabsTrigger>
            </TabsList>

            <TabsContent value="triggers" className="space-y-2">
              {nodeTypes
                .filter(nt => nt.type === "trigger")
                .map((nodeType, idx) => (
                  <Card
                    key={idx}
                    className="cursor-grab active:cursor-grabbing hover:shadow-lg transition-all border-2 border-transparent hover:border-blue-300 group"
                    draggable
                    onDragStart={(e) => {
                      setDraggedNodeType(nodeType)
                      e.dataTransfer.effectAllowed = "copy"
                    }}
                    onDragEnd={() => {
                      setDraggedNodeType(null)
                      setDragPreview({ x: 0, y: 0, visible: false })
                    }}
                    onClick={() => handleAddNode(nodeType)}
                  >
                    <CardContent className="p-3.5 flex items-center gap-3">
                      <div className={`${nodeType.color} p-2.5 rounded-lg text-white shadow-sm group-hover:scale-110 transition-transform`}>
                        {nodeType.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{nodeType.name}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{nodeType.description}</p>
                      </div>
                      <Plus className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </CardContent>
                  </Card>
                ))}
            </TabsContent>

            <TabsContent value="actions" className="space-y-2">
              {filteredNodeTypes
                .filter(nt => nt.type === "action")
                .map((nodeType, idx) => (
                  <Card
                    key={idx}
                    className="cursor-grab active:cursor-grabbing hover:shadow-lg transition-all border-2 border-transparent hover:border-green-300 group"
                    draggable
                    onDragStart={(e) => {
                      setDraggedNodeType(nodeType)
                      e.dataTransfer.effectAllowed = "copy"
                    }}
                    onDragEnd={() => {
                      setDraggedNodeType(null)
                      setDragPreview({ x: 0, y: 0, visible: false })
                    }}
                    onClick={() => handleAddNode(nodeType)}
                  >
                    <CardContent className="p-3.5 flex items-center gap-3">
                      <div className={`${nodeType.color} p-2.5 rounded-lg text-white shadow-sm group-hover:scale-110 transition-transform`}>
                        {nodeType.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{nodeType.name}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{nodeType.description}</p>
                      </div>
                      <Plus className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </CardContent>
                  </Card>
                ))}
            </TabsContent>

            <TabsContent value="transform" className="space-y-2">
              {filteredNodeTypes
                .filter(nt => nt.type === "transform")
                .map((nodeType, idx) => (
                  <Card
                    key={idx}
                    className="cursor-grab active:cursor-grabbing hover:shadow-lg transition-all border-2 border-transparent hover:border-purple-300 group"
                    draggable
                    onDragStart={(e) => {
                      setDraggedNodeType(nodeType)
                      e.dataTransfer.effectAllowed = "copy"
                    }}
                    onDragEnd={() => {
                      setDraggedNodeType(null)
                      setDragPreview({ x: 0, y: 0, visible: false })
                    }}
                    onClick={() => handleAddNode(nodeType)}
                  >
                    <CardContent className="p-3.5 flex items-center gap-3">
                      <div className={`${nodeType.color} p-2.5 rounded-lg text-white shadow-sm group-hover:scale-110 transition-transform`}>
                        {nodeType.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{nodeType.name}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{nodeType.description}</p>
                      </div>
                      <Plus className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </CardContent>
                  </Card>
                ))}
            </TabsContent>

            <TabsContent value="logic" className="space-y-2">
              {filteredNodeTypes
                .filter(nt => nt.type === "logic")
                .map((nodeType, idx) => (
                  <Card
                    key={idx}
                    className="cursor-grab active:cursor-grabbing hover:shadow-lg transition-all border-2 border-transparent hover:border-orange-300 group"
                    draggable
                    onDragStart={(e) => {
                      setDraggedNodeType(nodeType)
                      e.dataTransfer.effectAllowed = "copy"
                    }}
                    onDragEnd={() => {
                      setDraggedNodeType(null)
                      setDragPreview({ x: 0, y: 0, visible: false })
                    }}
                    onClick={() => handleAddNode(nodeType)}
                  >
                    <CardContent className="p-3.5 flex items-center gap-3">
                      <div className={`${nodeType.color} p-2.5 rounded-lg text-white shadow-sm group-hover:scale-110 transition-transform`}>
                        {nodeType.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{nodeType.name}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{nodeType.description}</p>
                      </div>
                      <Plus className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </CardContent>
                  </Card>
                ))}
            </TabsContent>
          </Tabs>
        </aside>

        <main className="flex-1 relative overflow-hidden bg-gray-100">
          <div className="absolute top-4 left-4 z-40 flex flex-col gap-2 bg-white border rounded-lg shadow-lg p-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCanvasZoom(Math.min(canvasZoom + 0.1, 2))}
              title="Acercar"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCanvasZoom(Math.max(canvasZoom - 0.1, 0.5))}
              title="Alejar"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                setCanvasZoom(1)
                setCanvasPan({ x: 0, y: 0 })
              }}
              title="Resetear vista"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
            <div className="text-xs text-center text-gray-600 px-2 py-1 border-t mt-1">
              {Math.round(canvasZoom * 100)}%
            </div>
          </div>
          
          <div className="absolute top-4 right-4 z-40 bg-white border rounded-lg shadow-lg p-3">
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs text-gray-500">Nodos</div>
                <div className="text-lg font-bold text-gray-900">{nodes.length}</div>
              </div>
              <div className="h-8 w-px bg-gray-300" />
              <div className="text-right">
                <div className="text-xs text-gray-500">Conexiones</div>
                <div className="text-lg font-bold text-gray-900">{connections.length}</div>
              </div>
              <div className="h-8 w-px bg-gray-300" />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowStats(!showStats)}
                title="Estadísticas"
              >
                <TrendingUp className="h-4 w-4" />
              </Button>
            </div>
            {showStats && (
              <div className="mt-3 pt-3 border-t space-y-3 max-h-[500px] overflow-y-auto">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-sm text-gray-900">Estadísticas</h4>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={async () => {
                      try {
                        const response = await fetch("/api/stats")
                        if (response.ok) {
                          const data = await response.json()
                          setStats(data)
                        }
                      } catch (error) {
                        console.error("Error cargando estadísticas:", error)
                      }
                    }}
                  >
                    <Activity className="h-4 w-4" />
                  </Button>
                </div>
                {stats ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 bg-blue-50 rounded">
                        <div className="text-xs text-gray-600">Workflows</div>
                        <div className="text-lg font-bold text-gray-900">{stats.totalWorkflows}</div>
                        <div className="text-xs text-gray-500">{stats.activeWorkflows} activos</div>
                      </div>
                      <div className="p-2 bg-green-50 rounded">
                        <div className="text-xs text-gray-600">Ejecuciones</div>
                        <div className="text-lg font-bold text-gray-900">{stats.totalExecutions}</div>
                        <div className="text-xs text-gray-500">{stats.successRate}% éxito</div>
                      </div>
                      <div className="p-2 bg-purple-50 rounded">
                        <div className="text-xs text-gray-600">Exitosas</div>
                        <div className="text-lg font-bold text-gray-900">{stats.successfulExecutions}</div>
                      </div>
                      <div className="p-2 bg-red-50 rounded">
                        <div className="text-xs text-gray-600">Fallidas</div>
                        <div className="text-lg font-bold text-gray-900">{stats.failedExecutions}</div>
                      </div>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <div className="text-xs text-gray-600 mb-1">Duración promedio</div>
                      <div className="text-sm font-semibold text-gray-900">{stats.avgDuration}ms</div>
                    </div>
                    {stats.topWorkflows && stats.topWorkflows.length > 0 && (
                      <div>
                        <div className="text-xs font-semibold text-gray-700 mb-2">Top Workflows</div>
                        <div className="space-y-1">
                          {stats.topWorkflows.map((wf: any) => (
                            <div key={wf.id} className="flex items-center justify-between text-xs p-1.5 bg-gray-50 rounded">
                              <span className="text-gray-700 truncate flex-1">{wf.name}</span>
                              <span className="text-gray-500 ml-2">{wf.executions} ejec.</span>
                              <span className="text-green-600 ml-2">{wf.successRate}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Triggers:</span>
                      <span className="font-semibold">{nodes.filter(n => n.type === "trigger").length}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Acciones:</span>
                      <span className="font-semibold">{nodes.filter(n => n.type === "action").length}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Lógica:</span>
                      <span className="font-semibold">{nodes.filter(n => n.type === "logic").length}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Configurados:</span>
                      <span className="font-semibold text-green-600">
                        {nodes.filter(n => n.config && Object.keys(n.config).length > 0).length}
                      </span>
                    </div>
                    <div className="text-center py-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          try {
                            const response = await fetch("/api/stats")
                            if (response.ok) {
                              const data = await response.json()
                              setStats(data)
                            }
                          } catch (error) {
                            console.error("Error cargando estadísticas:", error)
                          }
                        }}
                      >
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Cargar Estadísticas
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
          <div
            ref={canvasRef}
            className="w-full h-full relative overflow-hidden"
            style={{
              backgroundImage: "radial-gradient(circle, #e5e7eb 1px, transparent 1px)",
              backgroundSize: `${20 * canvasZoom}px ${20 * canvasZoom}px`,
              backgroundPosition: `${canvasPan.x}px ${canvasPan.y}px`
            }}
            onMouseMove={(e) => {
              handleCanvasMouseMove(e)
              if (isPanning && canvasRef.current) {
                const deltaX = e.clientX - panStart.x
                const deltaY = e.clientY - panStart.y
                setCanvasPan({
                  x: canvasPan.x + deltaX,
                  y: canvasPan.y + deltaY
                })
                setPanStart({ x: e.clientX, y: e.clientY })
              }
            }}
            onMouseDown={(e) => {
              if (e.button === 1 || (e.button === 0 && e.altKey)) {
                e.preventDefault()
                setIsPanning(true)
                setPanStart({ x: e.clientX, y: e.clientY })
              }
            }}
            onMouseUp={() => setIsPanning(false)}
            onMouseLeave={() => setIsPanning(false)}
            onWheel={(e) => {
              e.preventDefault()
              const delta = e.deltaY > 0 ? -0.1 : 0.1
              setCanvasZoom(Math.max(0.5, Math.min(2, canvasZoom + delta)))
            }}
            onDragOver={(e) => {
              e.preventDefault()
              e.dataTransfer.dropEffect = "copy"
              if (canvasRef.current && draggedNodeType) {
                const rect = canvasRef.current.getBoundingClientRect()
                setDragPreview({
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                  visible: true
                })
              }
            }}
            onDrop={(e) => {
              e.preventDefault()
              if (draggedNodeType && canvasRef.current) {
                const rect = canvasRef.current.getBoundingClientRect()
                const x = (e.clientX - rect.left - canvasPan.x) / canvasZoom
                const y = (e.clientY - rect.top - canvasPan.y) / canvasZoom
                
                const newId = Date.now().toString()
                const newNode: Node = {
                  id: newId,
                  type: draggedNodeType.type,
                  name: draggedNodeType.name,
                  x: x - 96,
                  y: y - 40,
                  icon: draggedNodeType.icon,
                  color: draggedNodeType.color
                }
                setNodes([...nodes, newNode])
                saveToHistory()
              }
              setDraggedNodeType(null)
              setDragPreview({ x: 0, y: 0, visible: false })
            }}
            onDragLeave={() => {
              setDragPreview({ x: 0, y: 0, visible: false })
            }}
          >
            <svg
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
              style={{ zIndex: 1 }}
            >
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="3"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3, 0 6" fill="#6b7280" />
                </marker>
              </defs>
              {connections.map((conn: Connection) => {
                const fromNode = nodes.find(n => n.id === conn.from)
                const toNode = nodes.find(n => n.id === conn.to)
                if (!fromNode || !toNode) return null
                
                const fromX = (fromNode.x + 96) * canvasZoom + canvasPan.x
                const fromY = (fromNode.y + 80) * canvasZoom + canvasPan.y
                const toX = (toNode.x + 96) * canvasZoom + canvasPan.x
                const toY = (toNode.y + 80) * canvasZoom + canvasPan.y
                const midX = (fromX + toX) / 2
                const midY = (fromY + toY) / 2
                
                // Determinar color según tipo de nodo
                let strokeColor = "#6b7280"
                if (fromNode.type === "logic") strokeColor = "#f97316"
                else if (fromNode.type === "transform") strokeColor = "#a855f7"
                else if (fromNode.type === "trigger") strokeColor = "#3b82f6"
                
                return (
                  <g key={conn.id}>
                    <path
                      d={`M ${fromX} ${fromY} Q ${midX} ${midY} ${toX} ${toY}`}
                      stroke={strokeColor}
                      strokeWidth={Math.max(2, 2.5 * canvasZoom)}
                      fill="none"
                      markerEnd="url(#arrowhead)"
                      className="hover:opacity-80 transition-opacity cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (confirm("¿Eliminar esta conexión?")) {
                          setConnections(connections.filter(c => c.id !== conn.id))
                          saveToHistory()
                          addToast("Conexión eliminada", "La conexión se ha eliminado correctamente", "success")
                        }
                      }}
                    />
                    <path
                      d={`M ${fromX} ${fromY} Q ${midX} ${midY} ${toX} ${toY}`}
                      stroke="transparent"
                      strokeWidth={Math.max(8, 10 * canvasZoom)}
                      fill="none"
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (confirm("¿Eliminar esta conexión?")) {
                          setConnections(connections.filter(c => c.id !== conn.id))
                          saveToHistory()
                          addToast("Conexión eliminada", "La conexión se ha eliminado correctamente", "success")
                        }
                      }}
                    />
                  </g>
                )
              })}
              {connectingFrom && (
                <path
                  d={`M ${getNodePosition(connectingFrom).x + 96 * canvasZoom} ${getNodePosition(connectingFrom).y + 80 * canvasZoom} Q ${(getNodePosition(connectingFrom).x + mousePos.x) / 2} ${(getNodePosition(connectingFrom).y + mousePos.y) / 2} ${mousePos.x} ${mousePos.y}`}
                  stroke="#3b82f6"
                  strokeWidth={Math.max(1, 2 * canvasZoom)}
                  strokeDasharray="5,5"
                  fill="none"
                />
              )}
            </svg>

            {dragPreview.visible && draggedNodeType && (
              <div
                className="absolute pointer-events-none z-50"
                style={{
                  left: dragPreview.x - 96,
                  top: dragPreview.y - 40
                }}
              >
                <Card className="w-48 shadow-2xl opacity-75 border-2 border-blue-500 bg-white">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className={`${draggedNodeType.color} p-2 rounded text-white`}>
                        {draggedNodeType.icon}
                      </div>
                    </div>
                    <CardTitle className="text-sm mt-2 font-semibold text-gray-900">{draggedNodeType.name}</CardTitle>
                  </CardHeader>
                </Card>
              </div>
            )}

            {nodes.map((node: Node) => (
              <div
                key={node.id}
                className={`absolute cursor-move ${selectedNode === node.id ? "ring-2 ring-gray-900 ring-offset-2" : ""} ${connectingFrom === node.id ? "ring-2 ring-blue-500" : ""}`}
                style={{
                  left: node.x * canvasZoom + canvasPan.x,
                  top: node.y * canvasZoom + canvasPan.y,
                  zIndex: connectingFrom === node.id ? 20 : 10
                }}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                onClick={(e) => {
                  e.stopPropagation()
                  if (connectingFrom && connectingFrom !== node.id) {
                    handleConnectionEnd(node.id)
                  } else {
                    setSelectedNode(node.id)
                  }
                }}
              >
                <Card className="shadow-lg hover:shadow-xl transition-all bg-white" style={{ width: `${192 * canvasZoom}px` }}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className={`${node.color} p-2 rounded text-white`}>
                        {node.icon}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={(e) => {
                          e.stopPropagation()
                          setNodes(nodes.filter(n => n.id !== node.id))
                          setConnections(connections.filter(c => c.from !== node.id && c.to !== node.id))
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                    <CardTitle className="text-sm mt-2 font-semibold text-gray-900">{node.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {getConnectionCount(node.id) > 0 ? (
                          <CheckCircle2 className="h-3 w-3 text-green-500" />
                        ) : (
                          <Circle className="h-3 w-3 text-gray-300" />
                        )}
                        <span className="text-xs text-gray-500">
                          {getConnectionCount(node.id)} conexión{getConnectionCount(node.id) !== 1 ? 'es' : ''}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (connectingFrom === node.id) {
                            setConnectingFrom(null)
                          } else {
                            handleConnectionStart(node.id)
                          }
                        }}
                      >
                        {connectingFrom === node.id ? "Cancelar" : "Conectar"}
                      </Button>
                    </div>
                  </CardContent>
                  <div
                    className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-4 h-4 bg-gray-700 rounded-full border-2 border-white cursor-pointer hover:bg-gray-900 transition-colors z-30"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (connectingFrom === node.id) {
                        setConnectingFrom(null)
                      } else if (connectingFrom) {
                        handleConnectionEnd(node.id)
                      } else {
                        handleConnectionStart(node.id)
                      }
                    }}
                    title="Punto de conexión"
                  />
                </Card>
              </div>
            ))}
          </div>

          {selectedNode && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white border rounded-lg shadow-lg p-4 z-20 min-w-[300px]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">
                  {nodes.find(n => n.id === selectedNode)?.name}
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setSelectedNode(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start"
                  onClick={() => {
                    const node = nodes.find(n => n.id === selectedNode)
                    if (node) {
                      setNodeConfig(node.config || {})
                      setShowConfigDialog(true)
                    }
                  }}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Configurar nodo
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start"
                  onClick={() => {
                    setShowCodeDialog(true)
                  }}
                >
                  <Code className="h-4 w-4 mr-2" />
                  Ver código
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start"
                  onClick={() => {
                    handleDuplicateNode(selectedNode)
                    setSelectedNode(null)
                  }}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicar nodo
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start text-red-600 hover:text-red-700"
                  onClick={() => {
                    setNodes(nodes.filter(n => n.id !== selectedNode))
                    setConnections(connections.filter(c => c.from !== selectedNode && c.to !== selectedNode))
                    setSelectedNode(null)
                    saveToHistory()
                  }}
                >
                  <X className="h-4 w-4 mr-2" />
                  Eliminar nodo
                </Button>
              </div>
            </div>
          )}

          {showLogs && (
            <div className="absolute right-4 top-4 bottom-4 w-[480px] bg-white border rounded-lg shadow-lg z-30 flex flex-col">
              <div className="p-4 border-b flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-gray-700" />
                  <h3 className="font-semibold text-gray-900">Logs de Ejecución</h3>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setShowLogs(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-3 border-b bg-gray-50 space-y-2">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Buscar logs..."
                      value={logsSearch}
                      onChange={(e) => setLogsSearch(e.target.value)}
                      className="pl-8 h-8 text-sm"
                    />
                  </div>
                  <select
                    value={logsStatusFilter}
                    onChange={(e) => setLogsStatusFilter(e.target.value)}
                    className="h-8 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="">Todos</option>
                    <option value="success">Exitosos</option>
                    <option value="error">Errores</option>
                    <option value="running">Ejecutando</option>
                  </select>
                </div>
                {logsTotal > 0 && (
                  <div className="text-xs text-gray-500">
                    Mostrando {logs.length} de {logsTotal} logs
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {logs.length === 0 ? (
                  <div className="text-center py-12">
                    <History className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No hay logs disponibles</p>
                  </div>
                ) : (
                  logs.map((log: any) => (
                    <Card key={log.id} className={`p-4 hover:shadow-md transition-shadow border-l-4 ${
                      log.status === "success" ? "border-l-green-500" : 
                      log.status === "error" ? "border-l-red-500" : 
                      "border-l-blue-500"
                    }`}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {log.status === "success" ? (
                            <div className="p-2 bg-green-100 rounded-full">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                          ) : log.status === "error" ? (
                            <div className="p-2 bg-red-100 rounded-full">
                              <AlertCircle className="h-5 w-5 text-red-600" />
                            </div>
                          ) : (
                            <div className="p-2 bg-blue-100 rounded-full">
                              <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                            </div>
                          )}
                          <div>
                            <span className="text-sm font-semibold text-gray-900 block">
                              {log.status === "success" ? "Ejecución Exitosa" : log.status === "error" ? "Error en Ejecución" : "Ejecutando"}
                            </span>
                            <div className="flex items-center gap-2 mt-1">
                              <Clock className="h-3 w-3 text-gray-400" />
                              <span className="text-xs text-gray-500">
                                {new Date(log.startedAt).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        {log.duration && (
                          <div className="text-right">
                            <div className="flex items-center gap-1 text-xs text-gray-600">
                              <Activity className="h-3 w-3" />
                              <span className="font-medium">{log.duration}ms</span>
                            </div>
                          </div>
                        )}
                      </div>
                      {log.error && (
                        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
                          <div className="flex items-start gap-2">
                            <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-red-800 font-mono">{log.error}</p>
                          </div>
                        </div>
                      )}
                      {log.result && log.status === "success" && (
                        <div className="mt-3 p-2 bg-gray-50 rounded border">
                          <details className="text-xs">
                            <summary className="cursor-pointer text-gray-600 font-medium mb-1">Ver resultado</summary>
                            <pre className="mt-2 text-xs overflow-auto max-h-32 font-mono text-gray-700">
                              {(() => {
                                try {
                                  return JSON.stringify(log.result, null, 2)
                                } catch (e: any) {
                                  return `Error al serializar: ${e.message}`
                                }
                              })()}
                            </pre>
                          </details>
                        </div>
                      )}
                    </Card>
                  ))
                )}
              </div>
              {logsTotal > logsLimit && (
                <div className="p-3 border-t bg-gray-50 flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (logsOffset > 0) {
                        setLogsOffset(Math.max(0, logsOffset - logsLimit))
                        loadLogs()
                      }
                    }}
                    disabled={logsOffset === 0}
                  >
                    Anterior
                  </Button>
                  <span className="text-xs text-gray-500">
                    Página {Math.floor(logsOffset / logsLimit) + 1} de {Math.ceil(logsTotal / logsLimit)}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (logsOffset + logsLimit < logsTotal) {
                        setLogsOffset(logsOffset + logsLimit)
                        loadLogs()
                      }
                    }}
                    disabled={logsOffset + logsLimit >= logsTotal}
                  >
                    Siguiente
                  </Button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Guardar Workflow</DialogTitle>
            <DialogDescription>
              Ingresa un nombre para tu workflow
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Nombre del Workflow
              </label>
              <input
                type="text"
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900"
                placeholder="Mi Workflow"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSaveWorkflow()
                  }
                }}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSaveWorkflow} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Configurar Nodo: {nodes.find(n => n.id === selectedNode)?.name}</DialogTitle>
            <DialogDescription>
              Configura los parámetros del nodo
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {renderNodeConfig()}
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowConfigDialog(false)}>
                Cancelar
              </Button>
              <Button 
                onClick={handleTestNode}
                variant="outline"
                disabled={testingNode}
              >
                {testingNode ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Probando...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Probar
                  </>
                )}
              </Button>
              <Button onClick={handleSaveNodeConfig}>
                Guardar
              </Button>
            </div>
            {testResult && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-sm">Resultado de Prueba</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto max-h-40">
                    {(() => {
                      try {
                        return JSON.stringify(testResult, null, 2)
                      } catch (e: any) {
                        return `Error al serializar: ${e.message}`
                      }
                    })()}
                  </pre>
                </CardContent>
              </Card>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showCodeDialog} onOpenChange={setShowCodeDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Código del Nodo: {nodes.find(n => n.id === selectedNode)?.name}</DialogTitle>
            <DialogDescription>
              Configuración y código generado
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Tabs defaultValue="config" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="config">Configuración JSON</TabsTrigger>
                <TabsTrigger value="code">Código Generado</TabsTrigger>
              </TabsList>
              <TabsContent value="config" className="mt-4">
                <Textarea
                  readOnly
                  value={(() => {
                    const node = nodes.find(n => n.id === selectedNode)
                    if (!node) return "{}"
                    const { icon, ...serializableNode } = node
                    return JSON.stringify(serializableNode, null, 2)
                  })()}
                  className="font-mono text-xs min-h-[300px]"
                />
              </TabsContent>
              <TabsContent value="code" className="mt-4">
                <div className="border rounded-lg overflow-hidden bg-gray-50 min-h-[300px]">
                  <CodeEditor
                    value={generateNodeCode()}
                    language="javascript"
                    readOnly={true}
                    className="h-[300px]"
                  />
                </div>
              </TabsContent>
            </Tabs>
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setShowCodeDialog(false)}>
                Cerrar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showWorkflowsDialog} onOpenChange={setShowWorkflowsDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Gestionar Workflows</DialogTitle>
            <DialogDescription>
              Carga, elimina o crea nuevos workflows
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setNodes([])
                  setConnections([])
                  setWorkflowId(null)
                  setWorkflowName("Nuevo Workflow")
                  setShowWorkflowsDialog(false)
                  addToast("Nuevo workflow", "Se ha creado un workflow vacío", "info")
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Workflow
              </Button>
            </div>
            <div className="border rounded-lg max-h-[400px] overflow-y-auto">
              {workflowsList.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Layers className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No hay workflows guardados</p>
                </div>
              ) : (
                <div className="divide-y">
                  {workflowsList.map((workflow) => (
                    <div key={workflow.id} className="p-4 hover:bg-gray-50 flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{workflow.name}</h4>
                        <p className="text-xs text-gray-500 mt-1">
                          {workflow.nodeCount} nodos • {workflow.connectionCount} conexiones
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Actualizado: {new Date(workflow.updatedAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => loadWorkflow(workflow.id)}
                        >
                          <FolderOpen className="h-4 w-4 mr-2" />
                          Cargar
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteWorkflow(workflow.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showCredentialsDialog} onOpenChange={setShowCredentialsDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Gestionar Credenciales</DialogTitle>
            <DialogDescription>
              Configura las credenciales para {selectedCredentialType || "la integración"}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  const response = await fetch("/api/credentials")
                  if (response.ok) {
                    const creds = await response.json()
                    const exportData = {
                      credentials: creds,
                      exportedAt: new Date().toISOString()
                    }
                    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement("a")
                    a.href = url
                    a.download = "credentials.json"
                    document.body.appendChild(a)
                    a.click()
                    document.body.removeChild(a)
                    URL.revokeObjectURL(url)
                    addToast("Credenciales exportadas", "Las credenciales se han descargado correctamente", "success")
                  }
                } catch (error: any) {
                  addToast("Error", error.message, "error")
                }
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const input = document.createElement("input")
                input.type = "file"
                input.accept = "application/json"
                input.onchange = async (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0]
                  if (file) {
                    try {
                      const text = await file.text()
                      const data = JSON.parse(text)
                      if (data.credentials && Array.isArray(data.credentials)) {
                        for (const cred of data.credentials) {
                          await fetch("/api/credentials", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(cred)
                          })
                        }
                        await loadCredentials()
                        addToast("Credenciales importadas", "Las credenciales se han importado correctamente", "success")
                      } else {
                        addToast("Error", "Formato de archivo inválido", "error")
                      }
                    } catch (error: any) {
                      addToast("Error", error.message, "error")
                    }
                  }
                }
                input.click()
              }}
            >
              <Upload className="h-4 w-4 mr-2" />
              Importar
            </Button>
          </div>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Nombre de la Credencial</Label>
              <Input
                value={newCredentialName}
                onChange={(e) => setNewCredentialName(e.target.value)}
                placeholder="Mi credencial de API"
              />
            </div>
            {selectedCredentialType && credentialTypes[selectedCredentialType as keyof typeof credentialTypes] && (
              <div className="space-y-4">
                {credentialTypes[selectedCredentialType as keyof typeof credentialTypes].fields.map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label>
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </Label>
                    {field.type === "select" ? (
                      <select
                        value={credentialForm[field.key] || ""}
                        onChange={(e) => setCredentialForm({ ...credentialForm, [field.key]: e.target.value })}
                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="">Seleccionar...</option>
                        {(field as any).options?.map((opt: string) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : field.type === "password" ? (
                      <Input
                        type="password"
                        value={credentialForm[field.key] || ""}
                        onChange={(e) => setCredentialForm({ ...credentialForm, [field.key]: e.target.value })}
                        placeholder={field.label}
                      />
                    ) : field.type === "number" ? (
                      <Input
                        type="number"
                        value={credentialForm[field.key] || ""}
                        onChange={(e) => setCredentialForm({ ...credentialForm, [field.key]: e.target.value })}
                        placeholder={field.label}
                      />
                    ) : (
                      <Input
                        type={field.type}
                        value={credentialForm[field.key] || ""}
                        onChange={(e) => setCredentialForm({ ...credentialForm, [field.key]: e.target.value })}
                        placeholder={field.label}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => {
                setShowCredentialsDialog(false)
                setCredentialForm({})
                setNewCredentialName("")
              }}>
                Cancelar
              </Button>
              <Button onClick={async () => {
                try {
                  const response = await fetch("/api/credentials", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: newCredentialName,
                      type: selectedCredentialType,
                      config: credentialForm
                    })
                  })
                  if (response.ok) {
                    const newCred = await response.json()
                    await loadCredentials()
                    setNodeConfig({ ...nodeConfig, credentialId: newCred.id })
                    setShowCredentialsDialog(false)
                    setCredentialForm({})
                    setNewCredentialName("")
                    addToast("Credencial creada", "La credencial se ha guardado correctamente", "success")
                  }
                } catch (error: any) {
                  addToast("Error", error.message, "error")
                }
              }}>
                Guardar Credencial
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showVariablesDialog} onOpenChange={setShowVariablesDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Variables Globales</DialogTitle>
            <DialogDescription>
              Define variables que puedes usar en cualquier configuración usando {"{{nombre}}"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="font-semibold text-sm mb-2">Nueva Variable</h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Nombre</Label>
                  <Input
                    value={newVariable.name}
                    onChange={(e) => setNewVariable({ ...newVariable, name: e.target.value })}
                    placeholder="API_URL"
                    className="text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Tipo</Label>
                  <select
                    value={newVariable.type}
                    onChange={(e) => setNewVariable({ ...newVariable, type: e.target.value as any })}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                  >
                    <option value="string">String</option>
                    <option value="number">Number</option>
                    <option value="boolean">Boolean</option>
                    <option value="json">JSON</option>
                  </select>
                </div>
                <div className="space-y-1 col-span-2">
                  <Label className="text-xs">Valor</Label>
                  <Input
                    value={newVariable.value}
                    onChange={(e) => setNewVariable({ ...newVariable, value: e.target.value })}
                    placeholder="https://api.example.com"
                    className="text-sm"
                  />
                </div>
                <div className="space-y-1 col-span-2">
                  <Label className="text-xs">Descripción (opcional)</Label>
                  <Input
                    value={newVariable.description}
                    onChange={(e) => setNewVariable({ ...newVariable, description: e.target.value })}
                    placeholder="URL base de la API"
                    className="text-sm"
                  />
                </div>
                <div className="col-span-2">
                  <Button
                    onClick={async () => {
                      try {
                        const response = await fetch("/api/variables", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(newVariable)
                        })
                        if (response.ok) {
                          await loadVariables()
                          setNewVariable({ name: "", value: "", type: "string", description: "" })
                          addToast("Variable creada", "La variable se ha guardado correctamente", "success")
                        } else {
                          const error = await response.json()
                          addToast("Error", error.error || "Error al crear variable", "error")
                        }
                      } catch (error: any) {
                        addToast("Error", error.message, "error")
                      }
                    }}
                    className="w-full"
                    size="sm"
                  >
                    Crear Variable
                  </Button>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-semibold text-sm mb-3">Variables Existentes</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {variables.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No hay variables definidas</p>
                ) : (
                  variables.map((variable) => (
                    <Card key={variable.id} className="p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <code className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                              {`{{${variable.name}}}`}
                            </code>
                            <span className="text-xs text-gray-500">({variable.type})</span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">{variable.value}</p>
                          {variable.description && (
                            <p className="text-xs text-gray-400 mt-1">{variable.description}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            if (confirm("¿Eliminar esta variable?")) {
                              try {
                                const response = await fetch(`/api/variables?id=${variable.id}`, {
                                  method: "DELETE"
                                })
                                if (response.ok) {
                                  await loadVariables()
                                  addToast("Variable eliminada", "La variable se ha eliminado correctamente", "success")
                                }
                              } catch (error: any) {
                                addToast("Error", error.message, "error")
                              }
                            }
                          }}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <HelpCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div className="text-xs text-blue-800">
                    <p className="font-semibold mb-1">Cómo usar variables:</p>
                    <p>Usa <code className="bg-blue-100 px-1 rounded">{`{{nombre}}`}</code> en cualquier campo de configuración.</p>
                    <p className="mt-1">Ejemplo: <code className="bg-blue-100 px-1 rounded">{`{{API_URL}}/users`}</code></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}


