import { CalendarDays } from "lucide-react"
import { getServerSession } from "next-auth"
import Image from "next/image"
import Link from "next/link"
import { db } from "@/_lib/prisma"
import { authOptions } from "@/app/lib/auth-options"
import { isCustomerVisibleService } from "@/app/lib/barbershop-service-visibility"
import { isBarbershopOwner } from "@/app/lib/barbershop-owner"
import LoginDialog from "@/components/login-dialog"
import ServiceMenu from "@/components/service-menu"

const Header = async () => {
  const [session, barbershop] = await Promise.all([
    getServerSession(authOptions),
    db.barbershop.findFirst({
      where: {
        name: {
          equals: "shinider",
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        barbershopServices: {
          select: {
            id: true,
            name: true,
          },
          orderBy: { name: "asc" },
        },
      },
    }),
  ])
  const visibleServices =
    barbershop?.barbershopServices.filter(
      (service) => isCustomerVisibleService(service.name),
    ) ?? []

  return (
    <header className="relative z-30 border-b border-white/10 bg-[#080808]/90 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center">
          <Image
            src="/logo01.png"
            alt="Schinider Barber Shop"
            width={400}
            height={150}
            priority
            className="h-auto w-[170px] sm:w-[190px]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/bookings"
            className="inline-flex items-center gap-2 rounded-full border border-[#f7e257]/30 bg-[#f7e257]/10 px-4 py-2 text-sm font-medium text-[#f7e257] transition hover:border-[#f7e257]/60 hover:bg-[#f7e257]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
          >
            <CalendarDays aria-hidden="true" className="h-4 w-4" />
            <span className="hidden sm:inline">Meus agendamentos</span>
            <span className="sm:hidden">Agendamentos</span>
          </Link>
          {isBarbershopOwner(session?.user?.email) && (
            <Link
              href="/admin/agendamentos"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
            >
              Gestão
            </Link>
          )}
          <LoginDialog />
          <ServiceMenu
            barbershopId={barbershop?.id ?? null}
            services={visibleServices}
          />
        </div>
      </div>
    </header>
  )
}

export default Header
