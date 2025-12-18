import { NextRequest, NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "data")
const VARIABLES_FILE = path.join(DATA_DIR, "variables.json")

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR)
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true })
  }
}

async function readVariables() {
  await ensureDataDir()
  try {
    const data = await fs.readFile(VARIABLES_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function writeVariables(variables: any[]) {
  await ensureDataDir()
  await fs.writeFile(VARIABLES_FILE, JSON.stringify(variables, null, 2))
}

export async function GET(request: NextRequest) {
  try {
    const variables = await readVariables()
    return NextResponse.json(variables)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, value, type, description } = body
    
    if (!name || value === undefined) {
      return NextResponse.json({ error: "Nombre y valor requeridos" }, { status: 400 })
    }
    
    const variables = await readVariables()
    
    if (variables.some((v: any) => v.name === name)) {
      return NextResponse.json({ error: "Ya existe una variable con ese nombre" }, { status: 400 })
    }
    
    const variable = {
      id: `var-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      value: String(value),
      type: type || "string",
      description: description || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    variables.push(variable)
    await writeVariables(variables)
    
    return NextResponse.json(variable, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, value, type, description } = body
    
    if (!id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 })
    }
    
    const variables = await readVariables()
    const index = variables.findIndex((v: any) => v.id === id)
    
    if (index === -1) {
      return NextResponse.json({ error: "Variable no encontrada" }, { status: 404 })
    }
    
    variables[index] = {
      ...variables[index],
      name: name || variables[index].name,
      value: value !== undefined ? String(value) : variables[index].value,
      type: type || variables[index].type,
      description: description !== undefined ? description : variables[index].description,
      updatedAt: new Date().toISOString()
    }
    
    await writeVariables(variables)
    return NextResponse.json(variables[index])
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
    
    const variables = await readVariables()
    const filtered = variables.filter((v: any) => v.id !== id)
    
    if (filtered.length === variables.length) {
      return NextResponse.json({ error: "Variable no encontrada" }, { status: 404 })
    }
    
    await writeVariables(filtered)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

