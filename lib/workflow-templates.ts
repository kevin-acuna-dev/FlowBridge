export interface WorkflowTemplate {
  id: string
  name: string
  description: string
  category: string
  icon: string
  nodes: any[]
  connections: any[]
}

export const workflowTemplates: WorkflowTemplate[] = [
  {
    id: "webhook-to-db",
    name: "Webhook a Base de Datos",
    description: "Recibe datos por webhook y los guarda en base de datos",
    category: "Integración",
    icon: "webhook",
    nodes: [
      { id: "1", type: "trigger", name: "Webhook", x: 100, y: 200, color: "bg-blue-500" },
      { id: "2", type: "action", name: "Base de Datos", x: 400, y: 200, color: "bg-green-500", config: { operation: "insert" } }
    ],
    connections: [
      { id: "conn-1", from: "1", to: "2" }
    ]
  },
  {
    id: "api-to-email",
    name: "API a Email",
    description: "Obtiene datos de una API y envía email de notificación",
    category: "Notificaciones",
    icon: "mail",
    nodes: [
      { id: "1", type: "trigger", name: "Programado", x: 100, y: 200, color: "bg-blue-500", config: { frequency: "daily" } },
      { id: "2", type: "action", name: "API REST", x: 400, y: 200, color: "bg-green-500", config: { method: "GET" } },
      { id: "3", type: "action", name: "Email", x: 700, y: 200, color: "bg-green-500" }
    ],
    connections: [
      { id: "conn-1", from: "1", to: "2" },
      { id: "conn-2", from: "2", to: "3" }
    ]
  },
  {
    id: "conditional-workflow",
    name: "Workflow Condicional",
    description: "Ejecuta diferentes acciones según una condición",
    category: "Lógica",
    icon: "git-branch",
    nodes: [
      { id: "1", type: "trigger", name: "Webhook", x: 100, y: 200, color: "bg-blue-500" },
      { id: "2", type: "logic", name: "Si/Entonces", x: 400, y: 200, color: "bg-orange-500", config: { condition: "equals", field: "data.status", value: "success" } },
      { id: "3", type: "action", name: "Email", x: 700, y: 150, color: "bg-green-500" },
      { id: "4", type: "action", name: "Chat", x: 700, y: 250, color: "bg-green-500" }
    ],
    connections: [
      { id: "conn-1", from: "1", to: "2" },
      { id: "conn-2", from: "2", to: "3" },
      { id: "conn-3", from: "2", to: "4" }
    ]
  },
  {
    id: "data-transform",
    name: "Transformación de Datos",
    description: "Transforma y filtra datos antes de procesarlos",
    category: "Transformación",
    icon: "arrow-right-left",
    nodes: [
      { id: "1", type: "trigger", name: "API REST", x: 100, y: 200, color: "bg-blue-500" },
      { id: "2", type: "transform", name: "Transformar Datos", x: 400, y: 200, color: "bg-purple-500" },
      { id: "3", type: "transform", name: "Filtrar", x: 700, y: 200, color: "bg-purple-500" },
      { id: "4", type: "action", name: "Base de Datos", x: 1000, y: 200, color: "bg-green-500" }
    ],
    connections: [
      { id: "conn-1", from: "1", to: "2" },
      { id: "conn-2", from: "2", to: "3" },
      { id: "conn-3", from: "3", to: "4" }
    ]
  }
]

