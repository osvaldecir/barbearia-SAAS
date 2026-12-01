import { Camera, MapPin, MessageCircle, Smartphone } from "lucide-react"

type BarbershopContactInfoProps = {
  address: string
  phone: string
}

const BarbershopContactInfo = ({
  address,
  phone,
}: BarbershopContactInfoProps) => {
  const phoneDigits = phone.replace(/\D/g, "")
  const whatsappPhone = phoneDigits.startsWith("55")
    ? phoneDigits
    : `55${phoneDigits}`

  return (
    <div className="grid grid-cols-1 justify-items-center gap-y-3 px-4 text-sm text-zinc-400 sm:grid-cols-4 sm:gap-x-4">
      <a
        href="https://www.instagram.com/schineider_barbershop/"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
      >
        <Camera
          aria-hidden="true"
          className="h-4 w-4 text-[#f7e257]"
        />
        Instagram
      </a>
      <a
        href={`tel:${phoneDigits}`}
        className="inline-flex items-center gap-2 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
      >
        <Smartphone
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[#f7e257]"
        />
        {phone}
      </a>
      <a
        href={`https://wa.me/${whatsappPhone}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e257]"
      >
        <MessageCircle
          aria-hidden="true"
          className="h-4 w-4 text-[#f7e257]"
        />
        WhatsApp
      </a>
      <p className="flex min-w-0 items-center gap-2 break-words">
        <MapPin
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-[#f7e257]"
        />
        <span className="whitespace-nowrap text-xs">{address}</span>
      </p>
    </div>
  )
}

export default BarbershopContactInfo
