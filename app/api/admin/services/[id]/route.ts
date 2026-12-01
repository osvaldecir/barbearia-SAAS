import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/app/lib/auth-options"
import { isBarbershopOwner } from "@/app/lib/barbershop-owner"
import { db } from "@/_lib/prisma"

type RouteContext = { params: { id: string } }
type ServiceUpdateInput = {
  imageUrl: string
  price: number
  weekdayPrice: number | null
  fridaySaturdayPrice: number | null
}

const isValidPrice = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value > 0 &&
  value <= 99999999.99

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

const isServiceUpdateInput = (value: unknown): value is ServiceUpdateInput =>
  typeof value === "object" &&
  value !== null &&
  "imageUrl" in value &&
  typeof value.imageUrl === "string" &&
  Boolean(value.imageUrl.trim()) &&
  isValidImageUrl(value.imageUrl.trim()) &&
  "price" in value &&
  isValidPrice(value.price) &&
  "weekdayPrice" in value &&
  "fridaySaturdayPrice" in value &&
  ((value.weekdayPrice === null && value.fridaySaturdayPrice === null) ||
    (isValidPrice(value.weekdayPrice) &&
      isValidPrice(value.fridaySaturdayPrice)))

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!isBarbershopOwner(session?.user?.email)) {
    return NextResponse.json(
      { error: "Acesso não autorizado." },
      { status: 403 },
    )
  }

  const body: unknown = await request.json()
  if (!isServiceUpdateInput(body)) {
    return NextResponse.json(
      {
        error: "Informe valores válidos e uma imagem HTTPS ou caminho público.",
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

  const result = await db.barbershopService.updateMany({
    where: { id: params.id, barbershopId: barbershop.id },
    data: {
      imageUrl: body.imageUrl.trim(),
      price: body.price,
      weekdayPrice: body.weekdayPrice,
      fridaySaturdayPrice: body.fridaySaturdayPrice,
    },
  })
  if (result.count === 0) {
    return NextResponse.json(
      { error: "Serviço não encontrado." },
      { status: 404 },
    )
  }

  return NextResponse.json({ success: true })
}
