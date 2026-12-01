const hiddenServiceNames = new Set([
  "shinider",
  "corte de cabelo",
  "pézinho",
  "massagem",
])

export const isCustomerVisibleService = (name: string) =>
  !hiddenServiceNames.has(name.trim().toLowerCase())
