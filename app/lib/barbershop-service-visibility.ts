const hiddenServiceNames = new Set([
  "shinider",
  "corte de cabelo",
  "pézinho",
  "massagem",
  "sobrancelha",
])

export const isCustomerVisibleService = (name: string) =>
  !hiddenServiceNames.has(name.trim().toLowerCase())
