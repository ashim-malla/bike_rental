export const motorbikeTypes = [
  {
    page: "scooter",
    label: "The Scooter",
    type: "Easy city rides",
    color: "bg-[#d9e8ff]",
  },
  {
    page: "street",
    label: "The Street",
    type: "Everyday power",
    color: "bg-[#e8e1ff]",
  },
  {
    page: "adventure",
    label: "The Adventure",
    type: "Beyond the city",
    color: "bg-[#dff1d8]",
  },
]

export const availabilityPages = {
  scooter: {
    title: "City scooters,",
    accent: "ready to ride.",
    description:
      "Light, automatic, and easy to handle. Choose a city scooter for effortless everyday exploring.",
    imageBackground: "bg-[#d9e8ff]",
  },
  street: {
    title: "Street motorbikes,",
    accent: "made to move.",
    description:
      "Responsive power and confident handling for city streets, ring roads, and everyday escapes.",
    imageBackground: "bg-[#e8e1ff]",
  },
  adventure: {
    title: "Adventure bikes,",
    accent: "go beyond.",
    description:
      "Tour-ready machines built for mountain roads, long days, and journeys beyond the valley.",
    imageBackground: "bg-[#dff1d8]",
  },
}

export const formatNpr = (rate) => `NPR ${Number(rate).toLocaleString("en-NP")}`

export function getCategoryCard(fleet, category) {
  const inCategory = fleet.filter((bike) => bike.category === category)
  const bike =
    inCategory.find((b) => b.availability && b.image) ||
    inCategory.find((b) => b.availability) ||
    inCategory[0]
  const lowestRate = inCategory.length
    ? Math.min(...inCategory.map((b) => Number(b.rate)))
    : null
  return { bike, lowestRate }
}
