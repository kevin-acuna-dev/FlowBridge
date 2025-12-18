export interface JSONSchema {
  type: string
  properties?: Record<string, JSONSchema>
  required?: string[]
  items?: JSONSchema
  enum?: any[]
  format?: string
  pattern?: string
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
}

export function validateJSON(data: any, schema: JSONSchema): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  
  function validateValue(value: any, schema: JSONSchema, path: string = ""): void {
    if (schema.type === "object" && schema.properties) {
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        errors.push(`${path}: debe ser un objeto`)
        return
      }
      
      if (schema.required) {
        for (const field of schema.required) {
          if (!(field in value)) {
            errors.push(`${path}.${field}: campo requerido`)
          }
        }
      }
      
      for (const [key, fieldSchema] of Object.entries(schema.properties)) {
        if (key in value) {
          validateValue(value[key], fieldSchema, path ? `${path}.${key}` : key)
        }
      }
    } else if (schema.type === "array" && schema.items) {
      if (!Array.isArray(value)) {
        errors.push(`${path}: debe ser un array`)
        return
      }
      
      value.forEach((item, index) => {
        validateValue(item, schema.items!, `${path}[${index}]`)
      })
    } else {
      if (schema.type === "string") {
        if (typeof value !== "string") {
          errors.push(`${path}: debe ser una cadena de texto`)
          return
        }
        if (schema.minLength && value.length < schema.minLength) {
          errors.push(`${path}: debe tener al menos ${schema.minLength} caracteres`)
        }
        if (schema.maxLength && value.length > schema.maxLength) {
          errors.push(`${path}: debe tener máximo ${schema.maxLength} caracteres`)
        }
        if (schema.pattern) {
          const regex = new RegExp(schema.pattern)
          if (!regex.test(value)) {
            errors.push(`${path}: no cumple con el patrón requerido`)
          }
        }
      } else if (schema.type === "number" || schema.type === "integer") {
        if (typeof value !== "number") {
          errors.push(`${path}: debe ser un número`)
          return
        }
        if (schema.minimum !== undefined && value < schema.minimum) {
          errors.push(`${path}: debe ser mayor o igual a ${schema.minimum}`)
        }
        if (schema.maximum !== undefined && value > schema.maximum) {
          errors.push(`${path}: debe ser menor o igual a ${schema.maximum}`)
        }
      } else if (schema.type === "boolean") {
        if (typeof value !== "boolean") {
          errors.push(`${path}: debe ser un booleano`)
        }
      }
      
      if (schema.enum && !schema.enum.includes(value)) {
        errors.push(`${path}: debe ser uno de: ${schema.enum.join(", ")}`)
      }
    }
  }
  
  validateValue(data, schema)
  
  return {
    valid: errors.length === 0,
    errors
  }
}

export const nodeSchemas: Record<string, JSONSchema> = {
  "API REST": {
    type: "object",
    properties: {
      url: { type: "string", minLength: 1 },
      method: { type: "string", enum: ["GET", "POST", "PUT", "PATCH", "DELETE"] },
      headers: { type: "object" },
      body: { type: "string" }
    },
    required: ["url", "method"]
  },
  "Base de Datos": {
    type: "object",
    properties: {
      operation: { type: "string", enum: ["query", "insert", "update", "delete"] },
      query: { type: "string", minLength: 1 }
    },
    required: ["operation", "query"]
  },
  "Email": {
    type: "object",
    properties: {
      to: { type: "string", pattern: "^[^@]+@[^@]+\\.[^@]+$" },
      subject: { type: "string", minLength: 1 },
      body: { type: "string" }
    },
    required: ["to", "subject"]
  },
  "Webhook": {
    type: "object",
    properties: {
      method: { type: "string", enum: ["GET", "POST", "PUT"] },
      secret: { type: "string" }
    }
  }
}

