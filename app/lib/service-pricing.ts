const businessTimeZone = "America/Sao_Paulo"

export const getScheduledServicePrices = (
  fallbackPrice: number,
  weekdayPrice?: number | null,
  fridaySaturdayPrice?: number | null,
) => ({
  weekday: weekdayPrice ?? fallbackPrice,
  fridaySaturday: fridaySaturdayPrice ?? fallbackPrice,
})

export const getServicePriceForWeekday = (
  fallbackPrice: number,
  weekday: number,
  weekdayPrice?: number | null,
  fridaySaturdayPrice?: number | null,
) => {
  const prices = getScheduledServicePrices(
    fallbackPrice,
    weekdayPrice,
    fridaySaturdayPrice,
  )
  return weekday >= 1 && weekday <= 4
    ? prices.weekday
    : weekday === 5 || weekday === 6
      ? prices.fridaySaturday
      : fallbackPrice
}

export const getBusinessWeekday = (date: Date) => {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: businessTimeZone,
    weekday: "short",
  }).format(date)

  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday)
}
