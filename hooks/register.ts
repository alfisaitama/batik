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

// Satu ubin kawung: empat daun kolang-kaling bergaris tepi mengarah ke sudut,
// dengan titik di tengah. Saat diulang, sudut ubin membentuk bunga kawung juga.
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
const KAWUNG = [
  { d: 'M0 0H48V48H0Z', color: 'surface-0' },
  {
    d: [kawungLeaf(-1, -1), kawungLeaf(1, -1), kawungLeaf(-1, 1), kawungLeaf(1, 1)].join('') +
      'M21.5 24a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z',
    color: 'border',
  },
] as const

// Satu ubin parang: lereng diagonal dengan dua garis tepi, rangkaian huruf S
// (bilah parang) di tengahnya, dan belah ketupat mlinjon di antara lereng.
// Setiap garis punya kembaran bergeser 48 supaya sambungan antarubin rapi.
const PARANG = [
  { d: 'M0 0H48V48H0Z', color: 'surface-0' },
  { d: 'M0 36L36 0M12 48L48 12M0 12L12 0M36 48L48 36', strokeWidth: 1.5, color: 'border' },
  { d: 'M0 48C11 47 13 25 24 24C35 23 37 1 48 0', strokeWidth: 2.5, color: 'border' },
  { d: 'M36 31L41 36L36 41L31 36ZM12 7L17 12L12 17L7 12Z', color: 'border' },
] as const

type Motif = 'kawung' | 'parang'
const MOTIFS: Record<Motif, ThemeSetArgs['backdrop']> = {
  kawung: { vector: { viewBox: 48, size: [56, 56], repeat: true, paths: KAWUNG } },
  parang: { vector: { viewBox: 48, size: [64, 64], repeat: true, paths: PARANG } },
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

const apply = async ($: EngineInterface, motif: Motif) => {
  const base: ThemeSetArgs = { colors: theme, backdrop: MOTIFS[motif] }
  let set
  try {
    set = await $.theme.set({ ...base, style: STYLE })
  } catch (error) {
    // Versi aplikasi lama yang belum menerima `style`: pasang warna dan latarnya saja.
    $.ui.log(String(error))
    set = await $.theme.set(base)
  }

  if (!set.isDrawn) {
    $.ui.status(set.reason)
  }
}

export const register: Register = on => {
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
      return { text: `Motif sekarang: ${now}. Ganti dengan /batik kawung atau /batik parang.`, isTextDisplayOnly: true }
    }

    if (!isMotif(asked)) {
      return { text: `Motif "${asked}" belum ada. Pilih kawung atau parang.`, isTextDisplayOnly: true }
    }

    await $.store.set(MOTIF_KEY, asked)
    await apply($, asked)

    return { text: `Tema batik sekarang bermotif ${asked}.`, isTextDisplayOnly: true }
  })
}
