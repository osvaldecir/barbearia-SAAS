import Link from "next/link"
import BarbershopContactInfo from "@/components/barbershop-contact-info"

type BarbershopItemProps = {
  barbershop: {
    id: string
    address: string
    phones: string
  }
}

const BarbershopItem = ({ barbershop }: BarbershopItemProps) => {
  return (
    <article className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#121212] p-4 shadow-lg shadow-black/20 transition hover:border-[#f7e257]/35 hover:shadow-xl hover:shadow-black/30">
      <BarbershopContactInfo
        address={barbershop.address}
        phone={barbershop.phones}
        compact
      />
      <div>
        <Link
          href={`/barbershops/${barbershop.id}`}
          className="flex w-full items-center justify-center rounded-lg bg-[#f7e257] px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-[#ffec70] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212]"
        >
          Agendar
        </Link>
      </div>
    </article>
  )
}

export default BarbershopItem
