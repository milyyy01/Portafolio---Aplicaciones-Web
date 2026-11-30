// ================================================================
// geoService.js — Geocodificación con OpenStreetMap Nominatim
// Calcula la distancia desde cualquier ciudad ecuatoriana
// hasta el campus de ULEAM Manta.
// No requiere API key. Uso justo (fair-use): máx 1 req/seg.
// ================================================================

// Coordenadas del campus ULEAM Manta
const ULEAM_LAT =  -0.9677
const ULEAM_LON = -80.7089

/**
 * Fórmula Haversine: distancia en línea recta entre dos coordenadas.
 * @returns {number} km (redondeado a entero)
 */
function haversine(lat1, lon1, lat2, lon2) {
  const R    = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a    = Math.sin(dLat / 2) ** 2
              + Math.cos(lat1 * Math.PI / 180)
              * Math.cos(lat2 * Math.PI / 180)
              * Math.sin(dLon / 2) ** 2
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}

/**
 * Convierte km a la etiqueta del select del formulario.
 */
function etiquetaRango(km) {
  if (km < 50)  return 'Menos de 50 km'
  if (km < 100) return 'Entre 50 y 100 km'
  if (km < 200) return 'Entre 100 y 200 km'
  return 'Más de 200 km'
}

/**
 * Calcula el nivel de prioridad base solo por distancia.
 * El puntaje real toma en cuenta más factores (beca, ingreso, etc.)
 * pero la distancia es el factor principal.
 */
export function calcularPrioridadPorDistancia(km) {
  if (km >= 200) return { nivel: 'Alta',  color: 'alta',  pts: 40 }
  if (km >= 100) return { nivel: 'Alta',  color: 'alta',  pts: 35 }
  if (km >= 50)  return { nivel: 'Media', color: 'media', pts: 25 }
  return          { nivel: 'Baja',  color: 'baja',  pts: 10 }
}

/**
 * Calcula el puntaje total de prioridad (0-100).
 * @param {object} datos — campos del formulario paso 2
 */
export function calcularPuntajeTotal(datos) {
  const { distanciaKm = 0, beca = '', ingreso = '', dependientes = '0', discapacidad = '' } = datos

  let pts = 0

  // Distancia (máx 40 pts)
  pts += calcularPrioridadPorDistancia(distanciaKm).pts

  // Beca activa (+15)
  if (beca === 'Sí') pts += 15

  // Ingreso familiar bajo (+25 / +15)
  if (ingreso === 'Menor a 1 SBU')     pts += 25
  else if (ingreso === 'Entre 1 y 2 SBU') pts += 15

  // Dependientes (+15 si > 2)
  if (Number(dependientes) > 2) pts += 15

  // Discapacidad (+5)
  if (discapacidad === 'Sí') pts += 5

  return Math.min(pts, 100)
}

/**
 * Geocodifica una ciudad/cantón usando Nominatim (OpenStreetMap).
 * Devuelve null si no encuentra resultados o hay error de red.
 *
 * @param {string} lugar — nombre del cantón/ciudad, ej. "Pedernales"
 * @returns {Promise<{distanciaKm, etiquetaRango, prioridad}|null>}
 */
export async function geocodificarLugar(lugar) {
  const query    = encodeURIComponent(`${lugar}, Ecuador`)
  const url      = `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1&countrycodes=ec`

  try {
    const res  = await fetch(url, {
      headers: { 'Accept-Language': 'es', 'User-Agent': 'SGRU-ULEAM/1.0' }
    })
    if (!res.ok) return null

    const data = await res.json()
    if (!data.length) return null

    const { lat, lon, display_name } = data[0]
    const km        = haversine(parseFloat(lat), parseFloat(lon), ULEAM_LAT, ULEAM_LON)
    const rango     = etiquetaRango(km)
    const prioridad = calcularPrioridadPorDistancia(km)

    return {
      distanciaKm:   km,
      etiquetaRango: rango,
      lugarNombre:   display_name.split(',')[0],  // solo el nombre del lugar
      prioridad
    }
  } catch {
    return null
  }
}
