import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/app/lib/auth-options"
import { isBarbershopOwner } from "@/app/lib/barbershop-owner"
import {
  maxServiceImageSizeBytes,
  serviceImageContentTypes,
} from "@/app/lib/service-image-upload"
import { db } from "@/_lib/prisma"

const parseServiceId = (payload: string | null) => {
  if (!payload) return null

  try {
    const value: unknown = JSON.parse(payload)
    if (
      typeof value === "object" &&
      value !== null &&
      "serviceId" in value &&
      typeof value.serviceId === "string"
    ) {
      return value.serviceId
    }
  } catch {
    return null
  }

  return null
}

export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: "O envio de imagens ainda não foi configurado neste ambiente." },
      { status: 503 },
    )
  }

  try {
    const body = (await request.json()) as HandleUploadBody
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const session = await getServerSession(authOptions)
        if (!isBarbershopOwner(session?.user?.email)) {
          throw new Error("Acesso não autorizado.")
        }

        const serviceId = parseServiceId(clientPayload)
        if (
          !serviceId ||
          !pathname.startsWith(`service-images/${serviceId}/`)
        ) {
          throw new Error("Serviço ou caminho de imagem inválido.")
        }

        const barbershop = await db.barbershop.findFirst({
          where: { name: { equals: "shinider", mode: "insensitive" } },
          select: { id: true },
        })
        if (!barbershop) throw new Error("Barbearia não encontrada.")

        const service = await db.barbershopService.findFirst({
          where: { id: serviceId, barbershopId: barbershop.id },
          select: { id: true },
        })
        if (!service) throw new Error("Serviço não encontrado.")

        return {
          allowedContentTypes: [...serviceImageContentTypes],
          maximumSizeInBytes: maxServiceImageSizeBytes,
          addRandomSuffix: true,
        }
      },
    })

    return NextResponse.json(response)
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível enviar a imagem.",
      },
      { status: 400 },
    )
  }
}
