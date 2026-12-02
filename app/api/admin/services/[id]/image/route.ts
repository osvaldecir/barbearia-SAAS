import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/app/lib/auth-options"
import { isBarbershopOwner } from "@/app/lib/barbershop-owner"
import { db } from "@/_lib/prisma"

type RouteContext = { params: { id: string } }

const isVercelBlobUrl = (value: unknown): value is string => {
  if (typeof value !== "string" || value.length > 2048) return false

  try {
    const url = new URL(value)
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".blob.vercel-storage.com") &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!isBarbershopOwner(session?.user?.email)) {
    return NextResponse.json(
      { error: "Acesso não autorizado." },
      { status: 403 },
    )
  }

  const body: unknown = await request.json()
  if (
    typeof body !== "object" ||
    body === null ||
    !("imageUrl" in body) ||
    !isVercelBlobUrl(body.imageUrl)
  ) {
    return NextResponse.json(
      { error: "A imagem enviada não é válida." },
      { status: 400 },
    )
  }

  const barbershop = await db.barbershop.findFirst({
    where: { name: { equals: "shinider", mode: "insensitive" } },
    select: { id: true },
  })
  if (!barbershop) {
    return NextResponse.json(
      { error: "Barbearia não encontrada." },
      { status: 404 },
    )
  }

  const result = await db.barbershopService.updateMany({
    where: { id: params.id, barbershopId: barbershop.id },
    data: { imageUrl: body.imageUrl },
  })
  if (result.count === 0) {
    return NextResponse.json(
      { error: "Serviço não encontrado." },
      { status: 404 },
    )
  }

  return NextResponse.json({ success: true })
}
