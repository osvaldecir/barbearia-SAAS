import { Camera, MapPin, MessageCircle, Smartphone } from "lucide-react"

type BarbershopContactInfoProps = {
  address: string
  phone: string
  compact?: boolean
}

const BarbershopContactInfo = ({
  address,
  phone,
  compact = false,
}: BarbershopContactInfoProps) => {
  const phoneDigits = phone.replace(/\D/g, "")
  const whatsappPhone = phoneDigits.startsWith("55")
    ? phoneDigits
    : `55${phoneDigits}`

  return (
    <div
      className={`grid grid-cols-1 justify-items-center gap-y-3 px-4 text-sm text-zinc-400 ${
        compact
          ? "sm:grid-cols-2 sm:gap-x-6"
          : "sm:grid-cols-2 sm:gap-x-4 lg:grid-cols-4"
      }`}
    >
      <a
        href="https://www.instagram.com/schineider_barbershop/"
        target="_blank"
        rel="noreferrer"
        className="inline-flex max-w-full min-w-0 items-center gap-2 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
      >
        <Camera
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[#f7e257]"
        />
        <span className="flex min-w-0 flex-col leading-tight">
          <span>Instagram</span>
          <span className="max-w-full break-all text-xs">
            @schineider_barbershop
          </span>
        </span>
      </a>
      <a
        href={`tel:${phoneDigits}`}
        className="inline-flex max-w-full min-w-0 items-center gap-2 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
      >
        <Smartphone
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[#f7e257]"
        />
        <span className="break-words">{phone}</span>
      </a>
      <a
        href={`https://wa.me/${whatsappPhone}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex max-w-full min-w-0 items-center gap-2 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
      >
        <MessageCircle
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[#f7e257]"
        />
        WhatsApp
      </a>
      <p className="flex w-full min-w-0 items-center gap-2">
        <MapPin
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-[#f7e257]"
        />
        <span className="min-w-0 break-words text-xs">{address}</span>
      </p>
    </div>
  )
}

export default BarbershopContactInfo
