import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Batik sogan: kain mori krem dan cokelat soga di siang hari, sogan gelap
// diterangi lampu di malam hari. Aksen nila, merah mengkudu, dan emas soga.
const { theme, problems } = makeColors({
  label: 'Batik',
  roles: { accent: '#2e4a7d', danger: '#a2352a', success: '#4f6b2f', warning: '#b07a1e', pro: '#6a3d5c' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#efe3cf',
        'surface-1': '#f5ecdd',
        'surface-2': '#faf4ea',
        'text-primary': '#2b1d12',
        'text-secondary': '#56402c',
        'text-muted': '#6e5843',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1c140e',
        'surface-1': '#251b13',
        'surface-2': '#2e2218',
        'surface-3': '#35281d',
        'text-primary': '#f2e6d4',
        'text-secondary': '#d2c2aa',
        'text-muted': '#ac9a82',
      },
    },
  },
})

// Latar berupa scene SVG: aplikasi desktop dan HP sama-sama menggambarnya.
// Warna dasar cokelat soga dengan motif krem, seperti kain batik sogan; panel
// aplikasi diberi kaca buram di atasnya supaya tulisan tetap terbaca.
const SOGA = '#6b4423'
const KREM = '#e9d8b8'

const leaf = (x0: number, y0: number, x1: number, y1: number, r: number) =>
  `M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}A${r} ${r} 0 0 1 ${x0} ${y0}Z`
const kawungLeaf = (sx: number, sy: number) => {
  const p = (d: number) => [24 + sx * d, 24 + sy * d] as const
  const [a, b] = p(3)
  const [c, d] = p(21)
  const [e, f] = p(5)
  const [g, h] = p(19)
  return leaf(a, b, c, d, 20) + leaf(e, f, g, h, 20)
}
const KAWUNG_TILE =
  `<path fill-rule="evenodd" fill="${KREM}" d="` +
  [kawungLeaf(-1, -1), kawungLeaf(1, -1), kawungLeaf(-1, 1), kawungLeaf(1, 1)].join('') +
  'M21.5 24a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z"/>'

const PARANG_TILE =
  `<g fill="none" stroke="${KREM}">` +
  '<path stroke-width="1.5" d="M0 36L36 0M12 48L48 12M0 12L12 0M36 48L48 36"/>' +
  '<path stroke-width="2.5" d="M0 48C11 47 13 25 24 24C35 23 37 1 48 0"/>' +
  `</g><path fill="${KREM}" d="M36 31L41 36L36 41L31 36ZM12 7L17 12L12 17L7 12Z"/>`

const scene = (tile: number, art: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">` +
  `<defs><pattern id="m" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse">` +
  `<svg viewBox="0 0 48 48" width="${tile}" height="${tile}"><g opacity="0.55">${art}</g></svg>` +
  `</pattern></defs><rect width="600" height="600" fill="${SOGA}"/><rect width="600" height="600" fill="url(#m)"/></svg>`

// Pita tipis bermotif batik di atas kotak prompt, dengan ubin yang sama.
const strip = (tile: number, art: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 20" width="360" height="20" preserveAspectRatio="xMidYMid slice">` +
  `<defs><pattern id="s" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse" y="-2">` +
  `<svg viewBox="0 0 48 48" width="${tile}" height="${tile}"><g opacity="0.8">${art}</g></svg>` +
  `</pattern></defs><rect width="360" height="20" rx="4" fill="${SOGA}"/><rect width="360" height="20" rx="4" fill="url(#s)"/></svg>`

type Motif = 'kawung' | 'parang'
const SCENES: Record<Motif, string> = {
  kawung: scene(64, KAWUNG_TILE),
  parang: scene(72, PARANG_TILE),
}
const STRIPS: Record<Motif, string> = {
  kawung: strip(24, KAWUNG_TILE),
  parang: strip(24, PARANG_TILE),
}
const isMotif = (value: unknown): value is Motif => value === 'kawung' || value === 'parang'

const STYLE: ThemeSetArgs['style'] = {
  Text: { fontFamily: ['serif'], fontSize: 16, lineHeight: 25 },
  Heading: { fontFamily: ['serif'], fontWeight: 'semibold', color: 'text-accent' },
  UserMessage: {
    backgroundColor: 'surface-1',
    borderColor: 'border-warning',
    borderWidth: 1.5,
    radius: [14, 14, 4, 14],
    paddingX: 14,
    paddingY: 10,
  },
  AssistantMessage: {
    backgroundColor: 'surface-2',
    borderColor: 'border',
    borderWidth: 1,
    radius: 10,
    padding: 14,
    shadow: { x: 0, y: 2, blur: 6, color: '#2b1d1222' },
  },
  ToolUse: { backgroundColor: 'surface-1', borderColor: 'border', borderWidth: 1, radius: 6, paddingX: 8 },
}

// Motif yang dipilih disimpan di $.store, jadi berlaku di semua sesi.
const MOTIF_KEY = 'motif'

// Motif yang sedang dipakai, untuk pita di atas prompt.
let currentMotif: Motif = 'kawung'

const apply = async ($: EngineInterface, motif: Motif) => {
  currentMotif = motif
  const base: ThemeSetArgs = { colors: theme, backdrop: { scene: motif, glass: {} } }
  let set
  try {
    set = await $.theme.set({ ...base, style: STYLE })
  } catch (error) {
    // Versi aplikasi lama yang belum menerima `style`: pasang warna dan latarnya saja.
    $.ui.log(String(error))
    set = await $.theme.set(base)
  }

  lastStatus = set.isDrawn
    ? 'aplikasi yang tersambung menyatakan bisa menggambar tema'
    : `tema tidak digambar: ${set.reason}`
}

// Hasil pemasangan tema terakhir, untuk ditampilkan oleh /batik.
let lastStatus = 'tema belum dipasang'

export const register: Register = on => {
  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }

    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      const { Text } = $.ui.resolve(e)
      return <Text color="warning">{'◆ ❖ '.repeat(8)}batik {currentMotif}</Text>
    }

    const { Box, Svg } = $.ui.resolve(e)

    return (
      <Box>
        <Svg source={STRIPS[currentMotif]} alt={`Pita batik motif ${currentMotif}`} height={20} />
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const motif = e.props.scene
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || !isMotif(motif)) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENES[motif]} alt={`Latar batik motif ${motif}`} />
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    await $.command.register({
      name: 'batik',
      description: 'Ganti motif tema batik: kawung atau parang',
      argumentHint: 'kawung | parang',
    })

    const stored = await $.store.get(MOTIF_KEY)
    await apply($, isMotif(stored) ? stored : 'kawung')

    return next(e)
  })

  on('command.run', { command: 'batik' }, async ($, e) => {
    const asked = e.args.trim().toLowerCase()

    if (asked === '') {
      const stored = await $.store.get(MOTIF_KEY)
      const now = isMotif(stored) ? stored : 'kawung'
      return {
        text: `Motif sekarang: ${now}. Status: ${lastStatus}. Ganti dengan /batik kawung atau /batik parang.`,
        isTextDisplayOnly: true,
      }
    }

    if (!isMotif(asked)) {
      return { text: `Motif "${asked}" belum ada. Pilih kawung atau parang.`, isTextDisplayOnly: true }
    }

    await $.store.set(MOTIF_KEY, asked)
    await apply($, asked)

    return { text: `Tema batik sekarang bermotif ${asked}. Status: ${lastStatus}.`, isTextDisplayOnly: true }
  })
}
