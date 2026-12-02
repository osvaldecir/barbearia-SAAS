import { getServerSession } from "next-auth"
import Link from "next/link"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/lib/auth-options"
import { isBarbershopOwner } from "@/app/lib/barbershop-owner"
import { db } from "@/_lib/prisma"
import ServiceCreateForm from "./service-create-form"
import ServiceEditor from "./service-editor"

export default async function AdminServicesPage() {
  const session = await getServerSession(authOptions)
  if (!isBarbershopOwner(session?.user?.email)) redirect("/")

  const barbershop = await db.barbershop.findFirst({
    where: { name: { equals: "shinider", mode: "insensitive" } },
    select: {
      name: true,
      barbershopServices: {
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          imageUrl: true,
          price: true,
          weekdayPrice: true,
          fridaySaturdayPrice: true,
        },
      },
    },
  })

  return (
    <main className="min-h-screen bg-[#080808] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-2xl border border-white/10 bg-[#121212] p-6">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
            Área do proprietário
          </p>
          <h1 className="text-3xl font-semibold">Serviços e imagens</h1>
          <p className="mt-3 text-sm text-zinc-400">
            Atualize os valores e a imagem exibidos para cada serviço de{" "}
            {barbershop?.name ?? "sua barbearia"}. As alterações aparecem para
            os clientes após salvar.
          </p>
          <Link
            href="/admin/agendamentos"
            className="mt-5 inline-flex rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
          >
            Voltar à gestão
          </Link>
        </header>

        {barbershop ? (
          <>
            <ServiceCreateForm />
            {barbershop.barbershopServices.length > 0 ? (
              <section aria-label="Editar serviços" className="space-y-4">
                {barbershop.barbershopServices.map((service) => (
                  <ServiceEditor
                    key={service.id}
                    service={{
                      ...service,
                      price: Number(service.price),
                      weekdayPrice:
                        service.weekdayPrice === null
                          ? null
                          : Number(service.weekdayPrice),
                      fridaySaturdayPrice:
                        service.fridaySaturdayPrice === null
                          ? null
                          : Number(service.fridaySaturdayPrice),
                    }}
                  />
                ))}
              </section>
            ) : (
              <p className="rounded-xl border border-white/10 bg-[#121212] p-6 text-sm text-zinc-400">
                Ainda não há serviços cadastrados nesta barbearia.
              </p>
            )}
          </>
        ) : (
          <p className="rounded-xl border border-white/10 bg-[#121212] p-6 text-sm text-zinc-400">
            Não foi possível encontrar a barbearia.
          </p>
        )}
      </div>
    </main>
  )
}
