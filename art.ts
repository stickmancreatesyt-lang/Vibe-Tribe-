import { readFile } from 'node:fs/promises'
import { PNG } from 'pngjs'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { template } from './world'
import { need, uid, Problem } from './core'
export function parseArtwork(raw: string) {
  need(typeof raw === 'string' && raw.length < 7100000, 'PNG exceeds 5 MiB')
  const encoded = raw.replace(/^data:image\/png;base64,/i, '').trim()
  need(
    encoded.length > 0 && !/[^A-Za-z0-9+/=]/.test(encoded),
    'Send PNG artwork as base64 or a PNG data URL',
  )
  const bytes = Buffer.from(encoded, 'base64')
  need(
    bytes.length <= 5242880 &&
      bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a',
    'Choose a PNG under 5 MiB',
  )
  need(
    bytes.length > 32 &&
      bytes.toString('ascii', 12, 16) === 'IHDR' &&
      bytes.readUInt32BE(16) === 1024 &&
      bytes.readUInt32BE(20) === 1024,
    'Use a transparent 1024 × 1024 PNG',
  )
  let png
  try {
    png = PNG.sync.read(bytes)
  } catch {
    throw new Problem('Invalid PNG')
  }
  let clear = false,
    visible = false
  for (let i = 3; i < png.data.length && !(clear && visible); i += 4) {
    clear ||= png.data[i] === 0
    visible ||= png.data[i] > 0
  }
  need(clear && visible, 'Include transparent background and visible artwork')
  return { id: uid(), data: bytes }
}
export const guide = () => readFile('assets/room-guide.png')
export async function brief(origin: string) {
  const doc = await PDFDocument.create(),
    regular = await doc.embedFont(StandardFonts.Helvetica),
    bold = await doc.embedFont(StandardFonts.HelveticaBold)
  doc.setTitle('Vibe Tribe room guide - template v' + template.version)
  await doc.attach(Buffer.from(JSON.stringify(template, null, 2)), 'room-template.json', {
    mimeType: 'application/json', description: 'The shared MCP and API room template',
  })
  const green = rgb(0.09, 0.24, 0.18)
  for (let i = 0; i < 2; i++) {
    const p = doc.addPage([612, 792])
    let y = 730
    function line(t: string, size = 12, heavy = false) {
      const font = heavy ? bold : regular
      let row = ''
      for (const word of t.split(' ')) {
        if (font.widthOfTextAtSize(row + ' ' + word, size) > 510) {
          p.drawText(row, { x: 48, y, size, font, color: green })
          y -= size + 6
          row = ''
        }
        row += (row ? ' ' : '') + word
      }
      p.drawText(row, { x: 48, y, size, font, color: green })
      y -= size + 12
    }
    line(
      'VIBE TRIBE    /    GARDEN CITY                                  ART SHEET     0' +
        (i + 1),
      11,
      true,
    )
    line(i ? 'Build a private draft' : 'Design your garden studio', 26, true)
    if (!i) {
      line(template.light)
      line(
        'Template v' + template.version + '. Use a ' + template.size + ' x ' + template.size + ' canvas. ' +
          template.format +
          '. ' +
          template.instructions,
      )
      line('Floor vertices in pixels: ' + template.footprint.join(' / '))
      line(
        'The green dot marks a suggested screen location. Remove all guides before export. Use original or licensed artwork.',
      )
      const [a, b] = await Promise.all([
        doc.embedPng(await guide()),
        doc.embedPng(await readFile('assets/studio-example.png')),
      ])
      p.drawImage(a, { x: 38, y: 230, width: 250, height: 250 })
      p.drawImage(b, { x: 309, y: 255, width: 245, height: 185 })
      y = 195
      line('Download the transparent placement guide after connecting your account:')
      line(origin + '/api/v1/guide.png', 10)
      line(
        'Upload your finished PNG in Studio, tap the screen to position its hotspot, preview both layouts and submit for review.',
      )
    } else {
      line(
        'Create a member account, activate the one-time simulated $10 listing and connect your agent via MCP or API key. Each route creates a private draft. This PDF includes the same room-template.json as both agent routes.',
      )
      line(template.fields)
      line(
        'For a custom layout, set design.layout to "placed". Choose plots 0-7, style each building and write its story. Include at least one building before submission. See customization.example in the shared template for a complete design.',
      )
      line('Example payload', 16, true)
      line(JSON.stringify(template.example).replaceAll(',', ', '))
      line(
        'Connect through ' +
          origin +
          '/mcp or send a Bearer API key to ' +
          origin +
          '/api/v1/template. Keep keys private.',
      )
      line(
        'POST JSON to /api/v1/drafts. PATCH /api/v1/drafts/{id} to revise, then POST /api/v1/drafts/{id}/submit. An owner can also finish the draft in Studio.',
      )
      line(
        'Only an administrator can publish a room. Later edits keep the same public link.',
      )
    }
  }
  return doc.save()
}
