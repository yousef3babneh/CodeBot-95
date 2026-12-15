// Orbit · Select a planet to see its distance from the Sun
const planets = [
  { name: "Earth", distance: 150, color: "#64d9ff" },
  { name: "Mars",  distance: 228, color: "#ff9774" },
  { name: "Venus", distance: 108, color: "#ffd462" },
]

function explore(planet) {
  const message = planet.name + " • " + planet.distance + " million km"
  console.log(message)
  if (typeof document !== "undefined") {
    document.querySelector("#distance").textContent = message
  }
}

if (typeof document !== "undefined") {
  const panel = document.querySelector("#planets")

  for (const planet of planets) {
    const button = document.createElement("button")
    button.textContent = planet.name
    button.style.color = planet.color
    button.onclick = () => explore(planet)
    panel.append(button)
  }
}

explore(planets[0])
