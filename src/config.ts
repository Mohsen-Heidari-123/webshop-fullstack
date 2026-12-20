// Adressen till API:t på ETT ställe.
// import.meta.env.VITE_API_URL läses från en miljövariabel när appen byggs.
// Finns den inte (som när du kör lokalt) används localhost.
export const API_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:3000";