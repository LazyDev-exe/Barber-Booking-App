import { useEffect } from 'react'

export default function SeoHead({ title, description, jsonLd = null }) {
  useEffect(() => {
    if (title) {
      document.title = `${title} | BarberHub`
    }

    if (description) {
      let meta = document.querySelector('meta[name="description"]')
      if (!meta) {
        meta = document.createElement('meta')
        meta.name = 'description'
        document.head.appendChild(meta)
      }
      meta.content = description
    }

    const scriptId = 'bh-json-ld'
    const existingScript = document.getElementById(scriptId)
    if (existingScript) existingScript.remove()

    if (jsonLd) {
      const script = document.createElement('script')
      script.id = scriptId
      script.type = 'application/ld+json'
      script.textContent = JSON.stringify(jsonLd)
      document.head.appendChild(script)
    }

    return () => {
      const el = document.getElementById(scriptId)
      if (el) el.remove()
    }
  }, [title, description, jsonLd])

  return null
}
