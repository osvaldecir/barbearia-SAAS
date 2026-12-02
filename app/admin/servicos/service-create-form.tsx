"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

const inputClassName =
  "w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white"

export default function ServiceCreateForm() {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)

  const createService = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return

    const form = event.currentTarget
    const formData = new FormData(form)
    setIsSaving(true)
    setError("")
    setSaved(false)

    try {
      const response = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          description: formData.get("description"),
          imageUrl: formData.get("imageUrl"),
          price: Number(formData.get("price")),
        }),
      })
      const result = (await response.json()) as { error?: string }
      if (!response.ok) {
        setError(result.error ?? "Não foi possível cadastrar o serviço.")
        return
      }

      setSaved(true)
      form.reset()
      router.refresh()
    } catch {
      setError("Não foi possível cadastrar o serviço. Verifique sua conexão.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#121212] p-5 sm:p-6">
      <h2 className="text-xl font-semibold">Adicionar novo serviço</h2>
      <p className="mt-1 text-sm text-zinc-400">
        O preço informado será usado em todos os dias. Você poderá ajustar os
        valores e a imagem depois do cadastro.
      </p>

      <form onSubmit={createService} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs text-zinc-400">
          Nome
          <input
            required
            name="name"
            maxLength={100}
            className={inputClassName}
          />
        </label>
        <label className="grid gap-1.5 text-xs text-zinc-400">
          Preço (R$)
          <input
            required
            name="price"
            type="number"
            min="0.01"
            max="99999999.99"
            step="0.01"
            className={inputClassName}
          />
        </label>
        <label className="grid gap-1.5 text-xs text-zinc-400 sm:col-span-2">
          Descrição
          <textarea
            required
            name="description"
            maxLength={500}
            rows={3}
            className={inputClassName}
          />
        </label>
        <label className="grid gap-1.5 text-xs text-zinc-400 sm:col-span-2">
          Imagem — URL HTTPS ou caminho público (ex.: /service-cabelo.png)
          <input
            required
            name="imageUrl"
            type="text"
            maxLength={2048}
            defaultValue="/service-cabelo.png"
            className={inputClassName}
          />
        </label>

        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-[#f7e257] px-4 py-2 text-sm font-semibold text-black disabled:cursor-wait disabled:opacity-50"
          >
            {isSaving ? "Cadastrando..." : "Cadastrar serviço"}
          </button>
          {saved && (
            <p role="status" className="text-sm text-emerald-300">
              Serviço cadastrado.
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}
        </div>
      </form>
    </section>
  )
}
