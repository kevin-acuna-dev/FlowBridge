export interface Variable {
  id: string
  name: string
  value: string
  type: "string" | "number" | "boolean" | "json"
  description?: string
  createdAt: string
  updatedAt: string
}

export function parseVariables(text: string, variables: Variable[]): string {
  if (!text) return text
  
  let result = text
  variables.forEach(variable => {
    const regex = new RegExp(`\\{\\{${variable.name}\\}\\}`, "g")
    result = result.replace(regex, variable.value)
  })
  
  return result
}

export function extractVariableNames(text: string): string[] {
  const regex = /\{\{(\w+)\}\}/g
  const matches = text.matchAll(regex)
  const names: string[] = []
  for (const match of matches) {
    if (!names.includes(match[1])) {
      names.push(match[1])
    }
  }
  return names
}

