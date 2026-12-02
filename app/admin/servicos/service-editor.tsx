"use client"

import Image from "next/image"
import { upload } from "@vercel/blob/client"
import { useRouter } from "next/navigation"
import { useRef, useState, type ChangeEvent, type FormEvent } from "react"
import {
  maxServiceImageSizeBytes,
  serviceImageContentTypes,
} from "@/app/lib/service-image-upload"

type EditableService = {
  id: string
  name: string
  description: string
  imageUrl: string
  price: number
  weekdayPrice: number | null
  fridaySaturdayPrice: number | null
}

const inputClassName =
  "w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white"

export default function ServiceEditor({
  service,
}: {
  service: EditableService
}) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [imageUrl, setImageUrl] = useState(service.imageUrl)
  const [price, setPrice] = useState(String(service.price))
  const [weekdayPrice, setWeekdayPrice] = useState(
    String(service.weekdayPrice ?? service.price),
  )
  const [fridaySaturdayPrice, setFridaySaturdayPrice] = useState(
    String(service.fridaySaturdayPrice ?? service.price),
  )
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [imageUploaded, setImageUploaded] = useState(false)
  const hasScheduledPrices =
    service.weekdayPrice !== null && service.fridaySaturdayPrice !== null
  const previewableImage =
    (imageUrl.startsWith("/") && !imageUrl.startsWith("//")) ||
    /^https:\/\//i.test(imageUrl)

  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ""
    if (!file) return

    setError("")
    setImageUploaded(false)
    if (
      !serviceImageContentTypes.some((contentType) => contentType === file.type)
    ) {
      setError("Escolha uma imagem JPEG, PNG, WebP ou AVIF.")
      return
    }
    if (file.size > maxServiceImageSizeBytes) {
      setError("A imagem deve ter no máximo 10 MB.")
      return
    }

    setIsUploading(true)
    const safeFileName = file.name.replace(/[^A-Za-z0-9._-]/g, "_")
    try {
      const blob = await upload(
        `service-images/${service.id}/${safeFileName || "imagem"}`,
        file,
        {
          access: "public",
          contentType: file.type,
          handleUploadUrl: "/api/admin/services/upload",
          clientPayload: JSON.stringify({ serviceId: service.id }),
        },
      )
      const response = await fetch(`/api/admin/services/${service.id}/image`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: blob.url }),
      })
      const result = (await response.json()) as { error?: string }
      if (!response.ok) {
        setError(result.error ?? "A foto foi enviada, mas não foi salva.")
        return
      }

      setImageUrl(blob.url)
      setImageUploaded(true)
      router.refresh()
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Não foi possível enviar a imagem.",
      )
    } finally {
      setIsUploading(false)
    }
  }

  const saveService = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return

    setIsSaving(true)
    setError("")
    setSaved(false)

    try {
      const response = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl,
          price: hasScheduledPrices ? Number(weekdayPrice) : Number(price),
          weekdayPrice: hasScheduledPrices ? Number(weekdayPrice) : null,
          fridaySaturdayPrice: hasScheduledPrices
            ? Number(fridaySaturdayPrice)
            : null,
        }),
      })
      const result = (await response.json()) as { error?: string }
      if (!response.ok) {
        setError(result.error ?? "Não foi possível salvar o serviço.")
        return
      }

      setSaved(true)
      router.refresh()
    } catch {
      setError("Não foi possível salvar o serviço. Verifique sua conexão.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <article className="grid gap-5 rounded-2xl border border-white/10 bg-[#121212] p-5 sm:p-6 md:grid-cols-[112px_1fr]">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-black/30">
        {previewableImage ? (
          <Image
            src={imageUrl}
            alt={`Imagem de ${service.name}`}
            fill
            unoptimized
            sizes="112px"
            className="object-cover"
          />
        ) : (
          <p className="flex h-full items-center justify-center p-2 text-center text-xs text-zinc-500">
            Prévia indisponível
          </p>
        )}
      </div>

      <form onSubmit={saveService} className="grid gap-4">
        <div>
          <h2 className="text-lg font-semibold">{service.name}</h2>
          <p className="mt-1 text-sm text-zinc-400">{service.description}</p>
        </div>

        <div className="grid gap-1.5 text-xs text-zinc-400">
          <label htmlFor={`service-image-${service.id}`}>
            Imagem — escolha uma foto ou informe uma URL HTTPS
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id={`service-image-${service.id}`}
              required
              type="text"
              maxLength={2048}
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className={inputClassName}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept={serviceImageContentTypes.join(",")}
              aria-label={`Procurar foto para ${service.name}`}
              className="sr-only"
              onChange={(event) => void uploadImage(event)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isSaving}
              className="shrink-0 rounded-lg border border-[#f7e257]/40 px-4 py-2 text-sm font-semibold text-[#f7e257] hover:bg-[#f7e257]/10 disabled:cursor-wait disabled:opacity-50"
            >
              {isUploading ? "Enviando foto..." : "Procurar foto"}
            </button>
          </div>
          <p className="text-xs text-zinc-500">
            JPEG, PNG, WebP ou AVIF; até 10 MB. No celular, você pode escolher
            na galeria ou nos arquivos.
          </p>
        </div>

        {hasScheduledPrices ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs text-zinc-400">
              Segunda a quinta (R$)
              <input
                required
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                value={weekdayPrice}
                onChange={(event) => setWeekdayPrice(event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="grid gap-1.5 text-xs text-zinc-400">
              Sexta e sábado (R$)
              <input
                required
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                value={fridaySaturdayPrice}
                onChange={(event) => setFridaySaturdayPrice(event.target.value)}
                className={inputClassName}
              />
            </label>
          </div>
        ) : (
          <label className="grid max-w-xs gap-1.5 text-xs text-zinc-400">
            Preço (R$)
            <input
              required
              type="number"
              min="0.01"
              max="99999999.99"
              step="0.01"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className={inputClassName}
            />
          </label>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="rounded-lg bg-[#f7e257] px-4 py-2 text-sm font-semibold text-black disabled:cursor-wait disabled:opacity-50"
          >
            {isSaving ? "Salvando..." : "Salvar alterações"}
          </button>
          {saved && (
            <p role="status" className="text-sm text-emerald-300">
              Alterações salvas.
            </p>
          )}
          {imageUploaded && (
            <p role="status" className="text-sm text-emerald-300">
              Foto enviada e atualizada.
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}
        </div>
      </form>
    </article>
  )
}
