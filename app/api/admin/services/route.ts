import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/app/lib/auth-options"
import { isBarbershopOwner } from "@/app/lib/barbershop-owner"
import { db } from "@/_lib/prisma"

type ServiceCreateInput = {
  name: string
  description: string
  imageUrl: string
  price: number
}

const isValidImageUrl = (value: string) => {
  if (value.length > 2048) return false
  if (value.startsWith("/") && !value.startsWith("//")) return true

  try {
    const url = new URL(value)
    return url.protocol === "https:" && !url.username && !url.password
  } catch {
    return false
  }
}

const isValidPrice = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value > 0 &&
  value <= 99999999.99

const isServiceCreateInput = (value: unknown): value is ServiceCreateInput =>
  typeof value === "object" &&
  value !== null &&
  "name" in value &&
  typeof value.name === "string" &&
  Boolean(value.name.trim()) &&
  value.name.trim().length <= 100 &&
  "description" in value &&
  typeof value.description === "string" &&
  Boolean(value.description.trim()) &&
  value.description.trim().length <= 500 &&
  "imageUrl" in value &&
  typeof value.imageUrl === "string" &&
  Boolean(value.imageUrl.trim()) &&
  isValidImageUrl(value.imageUrl.trim()) &&
  "price" in value &&
  isValidPrice(value.price)

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!isBarbershopOwner(session?.user?.email)) {
    return NextResponse.json(
      { error: "Acesso não autorizado." },
      { status: 403 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "Envie os dados do serviço em formato válido." },
      { status: 400 },
    )
  }

  if (!isServiceCreateInput(body)) {
    return NextResponse.json(
      {
        error:
          "Informe nome, descrição, imagem HTTPS ou caminho público e um preço válido.",
      },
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

  const service = await db.barbershopService.create({
    data: {
      name: body.name.trim(),
      description: body.description.trim(),
      imageUrl: body.imageUrl.trim(),
      price: body.price,
      barbershopId: barbershop.id,
    },
    select: { id: true },
  })

  return NextResponse.json({ success: true, serviceId: service.id })
}
