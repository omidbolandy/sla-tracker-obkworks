const FONT_NAME = 'Vazirmatn'
const FONT_FILE = 'Vazirmatn.ttf'
const FONT_URL = `${import.meta.env.BASE_URL}fonts/${FONT_FILE}`

let fontDataPromise

export function containsPersianArabic(value) {
  return /[\u0600-\u06FF]/.test(String(value ?? ''))
}

function toBase64(bytes) {
  let binary = ''
  const chunkSize = 0x8000

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize))
  }

  return btoa(binary)
}

async function loadFontData() {
  if (!fontDataPromise) {
    fontDataPromise = fetch(FONT_URL)
      .then((response) => {
        if (!response.ok) throw new Error('Persian PDF font is unavailable.')
        return response.arrayBuffer()
      })
      .then((buffer) => toBase64(new Uint8Array(buffer)))
      .catch((error) => {
        fontDataPromise = null
        throw error
      })
  }

  return fontDataPromise
}

export async function registerPersianFont(doc) {
  try {
    const fontData = await loadFontData()
    doc.addFileToVFS(FONT_FILE, fontData)
    doc.addFont(FONT_FILE, FONT_NAME, 'normal')
    doc.setFont(FONT_NAME, 'normal')
    return FONT_NAME
  } catch {
    return null
  }
}