import { NextRequest, NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

const DATA_DIR = path.join(process.cwd(), "data")
const CREDENTIALS_FILE = path.join(DATA_DIR, "credentials.json")

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR)
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true })
  }
}

async function readCredentials() {
  await ensureDataDir()
  try {
    const data = await fs.readFile(CREDENTIALS_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function writeCredentials(credentials: any[]) {
  await ensureDataDir()
  await fs.writeFile(CREDENTIALS_FILE, JSON.stringify(credentials, null, 2))
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")
    const type = searchParams.get("type")
    
    const credentials = await readCredentials()
    
    if (id) {
      const credential = credentials.find((c: any) => c.id === id)
      if (!credential) {
        return NextResponse.json({ error: "Credencial no encontrada" }, { status: 404 })
      }
      return NextResponse.json(credential)
    }
    
    if (type) {
      const filtered = credentials.filter((c: any) => c.type === type)
      return NextResponse.json(filtered)
    }
    
    return NextResponse.json(credentials)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, type, config } = body
    
    if (!name || !type || !config) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
    }
    
    const credentials = await readCredentials()
    const credential = {
      id: `cred-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      type,
      config,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    credentials.push(credential)
    await writeCredentials(credentials)
    
    return NextResponse.json(credential, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, config } = body
    
    if (!id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 })
    }
    
    const credentials = await readCredentials()
    const index = credentials.findIndex((c: any) => c.id === id)
    
    if (index === -1) {
      return NextResponse.json({ error: "Credencial no encontrada" }, { status: 404 })
    }
    
    credentials[index] = {
      ...credentials[index],
      name: name || credentials[index].name,
      config: config || credentials[index].config,
      updatedAt: new Date().toISOString()
    }
    
    await writeCredentials(credentials)
    return NextResponse.json(credentials[index])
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
    
    const credentials = await readCredentials()
    const filtered = credentials.filter((c: any) => c.id !== id)
    
    if (filtered.length === credentials.length) {
      return NextResponse.json({ error: "Credencial no encontrada" }, { status: 404 })
    }
    
    await writeCredentials(filtered)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

