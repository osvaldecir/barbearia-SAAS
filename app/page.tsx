import {
  CalendarDays,
  Clock3,
  MapPin,
  MessageCircle,
  Smartphone,
} from "lucide-react"
import { getServerSession } from "next-auth"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { authOptions } from "@/app/lib/auth-options"
import { isCustomerVisibleService } from "@/app/lib/barbershop-service-visibility"
import ServiceSearch from "@/components/service-search"
import UserGreeting from "@/components/user-greeting"
import BarbershopItem from "@/_components/barbershop-item"
import { db } from "@/_lib/prisma"

export const dynamic = "force-dynamic"

const toWhatsAppPhone = (phone: string) => {
  const phoneDigits = phone.replace(/\D/g, "")
  return phoneDigits.startsWith("55") ? phoneDigits : `55${phoneDigits}`
}

export default async function Home() {
  const [session, barberShops] = await Promise.all([
    getServerSession(authOptions),
    db.barbershop.findMany({
      where: {
        name: {
          equals: "shinider",
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        imageUrl: true,
        address: true,
        phones: true,
        barbershopServices: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { name: "asc" },
    }),
  ])
  const userEmail = session?.user?.email
  const user = userEmail
    ? await db.user.findUnique({
        where: { email: userEmail },
        select: { id: true },
      })
    : null
  const confirmedBookings = user
    ? await db.booking.findMany({
        where: {
          userId: user.id,
          status: "confirmed",
        },
        include: {
          barbershopService: {
            include: {
              barbershop: {
                select: {
                  name: true,
                  address: true,
                  phones: true,
                },
              },
            },
          },
        },
        orderBy: { date: "asc" },
      })
    : []
  const searchableServices = barberShops.flatMap((barbershop) =>
    barbershop.barbershopServices
      .filter((service) => isCustomerVisibleService(service.name))
      .map((service) => ({
        ...service,
        barbershopId: barbershop.id,
      })),
  )
  const appointmentsHref = barberShops[0]
    ? `/barbershops/${barberShops[0].id}`
    : "#barbershops-heading"

  const galleryPhotos = [
    "/fotopb01.jpg",
    "/fotobp02.jpg",
    "/fotobp03.jpg",
    "/fotobp04.jpg",
    "/fotobp05.jpg",
    "/fotobp06.jpg",
  ]

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080808] px-4 pb-16 pt-8 text-white sm:px-6 lg:px-8 lg:pt-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,_rgba(247,226,87,0.09),_transparent_65%)]" />
      <div className="relative mx-auto max-w-6xl">
        <section className="mb-8 flex flex-col gap-6 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <UserGreeting
            name={session?.user?.name}
            image={session?.user?.image}
          />

          <ServiceSearch services={searchableServices} />
        </section>

        <div className="relative mb-8 min-h-[220px] overflow-hidden rounded-3xl border border-white/10 bg-[#121212] shadow-2xl shadow-black/40 sm:mb-10 sm:min-h-[280px]">
          <Image
            src="/bannerP.png"
            alt="Barbeiro trabalhando, com o texto Excelência em Beleza Masculina"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1152px"
            className="object-cover object-center"
          />
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Atendimento premium",
              text: "Cortes e cuidados com acabamento impecável.",
            },
            {
              title: "Ambiente moderno",
              text: "Estilo, conforto e uma experiência de marca.",
            },
            {
              title: "Agendamento rápido",
              text: "Reserve seu horário em poucos segundos.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-white/10 bg-[#121212]/80 p-4 shadow-lg shadow-black/20"
            >
              <p className="text-sm font-semibold text-[#f7e257]">
                {feature.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                {feature.text}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <section aria-labelledby="booking-heading" className="lg:order-2">
            <div className="mb-4">
              <p className="mb-1 text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
                Seus horários confirmados
              </p>
              <h2
                id="booking-heading"
                className="text-xl font-semibold tracking-tight text-white"
              >
                Agendamentos
              </h2>
              <div
                role="group"
                aria-label="Serviços disponíveis"
                className="mt-4 flex flex-wrap gap-2 pb-1"
              >
                <Link
                  href={appointmentsHref}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#f7e257]/30 bg-[#f7e257]/10 px-3 py-2 text-sm font-medium text-[#f7e257] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
                >
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 bg-[#f7e257]"
                    style={{
                      mask: "url('/icon01.png') center / contain no-repeat",
                      WebkitMask:
                        "url('/icon01.png') center / contain no-repeat",
                    }}
                  />
                  Cabelo
                </Link>
                <Link
                  href={appointmentsHref}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#f7e257]/30 bg-[#f7e257]/10 px-3 py-2 text-sm font-medium text-[#f7e257] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
                >
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 bg-[#f7e257]"
                    style={{
                      mask: "url('/icon02.png') center / contain no-repeat",
                      WebkitMask:
                        "url('/icon02.png') center / contain no-repeat",
                    }}
                  />
                  Barba
                </Link>
                <Link
                  href={appointmentsHref}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#f7e257]/30 bg-[#f7e257]/10 px-3 py-2 text-sm font-medium text-[#f7e257] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
                >
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 bg-[#f7e257]"
                    style={{
                      mask: "url('/icon03.png') center / contain no-repeat",
                      WebkitMask:
                        "url('/icon03.png') center / contain no-repeat",
                    }}
                  />
                  Acabamento
                </Link>
                <Link
                  href={appointmentsHref}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#f7e257]/30 bg-[#f7e257]/10 px-3 py-2 text-sm font-medium text-[#f7e257] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
                >
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 bg-[#f7e257]"
                    style={{
                      mask: "url('/icon05.png') center / contain no-repeat",
                      WebkitMask:
                        "url('/icon05.png') center / contain no-repeat",
                    }}
                  />
                  Hidratação
                </Link>
                <Link
                  href={appointmentsHref}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#f7e257]/30 bg-[#f7e257]/10 px-3 py-2 text-sm font-medium text-[#f7e257] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
                >
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 bg-[#f7e257]"
                    style={{
                      mask: "url('/icon04.png') center / contain no-repeat",
                      WebkitMask:
                        "url('/icon04.png') center / contain no-repeat",
                    }}
                  />
                  Todos os serviços
                </Link>
              </div>
            </div>

            {confirmedBookings.length > 0 ? (
              <div className="space-y-4">
                {confirmedBookings.map((booking) => (
                  <article
                    key={booking.id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#191919] to-[#101010] shadow-xl shadow-black/20"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                      <span className="text-sm font-medium text-zinc-300">
                        Seu horário está reservado
                      </span>
                      <Badge className="h-auto rounded-full border border-[#f7e257]/20 bg-[#f7e257]/10 px-3 py-1 text-[11px] font-semibold text-[#f7e257] hover:bg-[#f7e257]/10">
                        Confirmado
                      </Badge>
                    </div>

                    <div className="flex items-center gap-4 p-5">
                      <div className="flex h-[72px] w-[72px] shrink-0 flex-col items-center justify-center rounded-xl border border-[#f7e257]/20 bg-[#f7e257]/10">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#f7e257]">
                          {new Intl.DateTimeFormat("pt-BR", {
                            month: "long",
                            timeZone: "America/Sao_Paulo",
                          }).format(booking.date)}
                        </span>
                        <span className="text-2xl font-bold leading-tight text-white">
                          {new Intl.DateTimeFormat("pt-BR", {
                            day: "2-digit",
                            timeZone: "America/Sao_Paulo",
                          }).format(booking.date)}
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          {new Intl.DateTimeFormat("pt-BR", {
                            year: "numeric",
                            timeZone: "America/Sao_Paulo",
                          }).format(booking.date)}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-semibold text-white">
                          {booking.barbershopService.name}
                        </h3>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-400">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays
                              aria-hidden="true"
                              className="h-4 w-4 text-[#f7e257]"
                            />
                            {new Intl.DateTimeFormat("pt-BR", {
                              dateStyle: "short",
                              timeZone: "America/Sao_Paulo",
                            }).format(booking.date)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock3
                              aria-hidden="true"
                              className="h-4 w-4 text-[#f7e257]"
                            />
                            {new Intl.DateTimeFormat("pt-BR", {
                              hour: "2-digit",
                              minute: "2-digit",
                              timeZone: "America/Sao_Paulo",
                            }).format(booking.date)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 border-t border-white/10 px-5 py-4 text-sm text-zinc-400">
                      <MapPin
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#f7e257]"
                      />
                      <span>
                        {booking.barbershopService.barbershop.address}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 border-t border-white/10 px-5 py-4 text-sm text-zinc-400">
                      <Smartphone
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-[#f7e257]"
                      />
                      <a
                        href={`tel:${booking.barbershopService.barbershop.phones.replace(/\D/g, "")}`}
                        className="transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
                      >
                        {booking.barbershopService.barbershop.phones}
                      </a>
                      <a
                        href={`https://wa.me/${toWhatsAppPhone(booking.barbershopService.barbershop.phones)}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Conversar pelo WhatsApp"
                        className="ml-10 inline-flex items-center gap-2 rounded-full text-zinc-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
                      >
                        <MessageCircle
                          aria-hidden="true"
                          className="h-5 w-5 text-[#f7e257]"
                        />
                        <span>Chamar no WhatsApp</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <article className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#191919] to-[#101010] p-5 shadow-xl shadow-black/20">
                <p className="font-semibold text-white">
                  {userEmail
                    ? "Você não tem agendamentos confirmados próximos."
                    : "Entre para acompanhar seus agendamentos."}
                </p>
                <Link
                  href={userEmail ? appointmentsHref : "/api/auth/signin"}
                  className="mt-3 inline-flex font-semibold text-[#f7e257] underline underline-offset-4"
                >
                  {userEmail ? "Agendar um serviço" : "Fazer login"}
                </Link>
              </article>
            )}
          </section>

          <section
            aria-labelledby="barbershops-heading"
            className="lg:order-1 lg:pt-[48px]"
          >
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 id="barbershops-heading" className="sr-only">
                  Barbearias
                </h2>
              </div>
              <span className="pb-0.5 text-sm text-zinc-500">
                {barberShops.length}{" "}
                {barberShops.length === 1 ? "local" : "locais"}
              </span>
            </div>

            {barberShops.length > 0 ? (
              <div className="grid gap-4">
                {barberShops.map((barbershop) => (
                  <BarbershopItem key={barbershop.id} barbershop={barbershop} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center">
                <p className="font-medium text-zinc-200">
                  Nenhuma barbearia por aqui ainda
                </p>
                <p className="mt-2 text-sm text-zinc-500">
                  Volte em breve para encontrar seu novo lugar favorito.
                </p>
              </div>
            )}
          </section>
        </div>

        <section aria-labelledby="gallery-heading" className="mt-12">
          <div className="mb-5">
            <p className="mb-1 text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
              Conheça nosso espaço
            </p>
            <h2
              id="gallery-heading"
              className="text-xl font-semibold tracking-tight text-white"
            >
              Galeria de fotos
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {galleryPhotos.map((photo, index) => (
              <div
                key={photo}
                className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#f7e257]/50 bg-[#121212]"
              >
                <Image
                  src={photo}
                  alt={`Foto ${index + 1} do espaço da barbearia`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 360px"
                  className="object-cover transition duration-500 hover:scale-105"
                />
              </div>
            ))}
          </div>

          <footer className="mt-10 border-t border-white/10 pt-6 text-center">
            <p className="text-sm text-zinc-500">
              2026 VianaWeb. Todos os direitos reservados.
            </p>
          </footer>
        </section>
      </div>
    </main>
  )
}
