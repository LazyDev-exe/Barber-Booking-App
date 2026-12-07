import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const KARACHI_CENTER = [24.8607, 67.0011]

export default function ShopMap({ shops = [], userCoords = null, onSelectShop }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current) return

    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, {
        center: userCoords ? [userCoords.lat, userCoords.lng] : KARACHI_CENTER,
        zoom: 12,
        scrollWheelZoom: false,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapRef.current)
    }

    const map = mapRef.current
    const layerGroup = L.layerGroup().addTo(map)

    if (userCoords) {
      L.circleMarker([userCoords.lat, userCoords.lng], {
        radius: 8,
        color: '#f59e0b',
        fillColor: '#fbbf24',
        fillOpacity: 0.9,
      })
        .bindPopup('<strong>Your location</strong>')
        .addTo(layerGroup)
    }

    const bounds = []
    shops.forEach((shop) => {
      const coords = shop.location?.coordinates
      if (!Array.isArray(coords) || coords.length !== 2) return
      const [lng, lat] = coords
      bounds.push([lat, lng])

      const marker = L.circleMarker([lat, lng], {
        radius: 10,
        color: '#000',
        weight: 2,
        fillColor: '#f59e0b',
        fillOpacity: 0.95,
      }).addTo(layerGroup)

      marker.bindPopup(
        `<div style="min-width:160px">
          <strong>${shop.shopName}</strong><br/>
          <span style="font-size:12px;color:#555">${shop.address}</span><br/>
          <span style="font-size:12px">★ ${shop.ratingAvg || 'New'}</span>
        </div>`,
      )

      marker.on('click', () => {
        if (onSelectShop) onSelectShop(shop._id)
      })
    })

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 })
    } else if (userCoords) {
      map.setView([userCoords.lat, userCoords.lng], 12)
    }

    return () => {
      layerGroup.remove()
    }
  }, [shops, userCoords, onSelectShop])

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900">
      <div ref={containerRef} className="h-[420px] w-full" aria-label="Map of barber shops" />
    </div>
  )
}
