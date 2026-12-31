import { writeFile } from 'node:fs/promises'

// Capture synthetic print fixtures only. No DOM, images, HTML or scripts cross the boundary.
export async function capture(page, name) {
  await page.emulateMedia({ media: 'print' })
  try {
    const pages = await page.locator('article').evaluateAll((nodes) =>
      nodes.map((node) => {
        const origin = node.getBoundingClientRect(),
          scale = 595.28 / origin.width
        const pt = (x) => Math.round(x * scale * 100) / 100
        const color = (s) =>
          '#' +
          s
            .match(/\d+/g)
            .slice(0, 3)
            .map((v) => Number(v).toString(16).padStart(2, '0'))
            .join('')
        const boxes = [],
          lines = []
        for (const el of node.querySelectorAll('*')) {
          const s = getComputedStyle(el),
            r = el.getBoundingClientRect()
          if (!r.width || !r.height) continue
          const x = pt(r.left - origin.left),
            y = pt(r.top - origin.top),
            w = pt(r.width)
          if (s.backgroundColor.startsWith('rgb(') && el.tagName !== 'I')
            boxes.push([x, y, w, pt(r.height), color(s.backgroundColor)])
          for (const side of ['Top', 'Bottom']) {
            const thickness = parseFloat(s['border' + side + 'Width']) * 0.96
            if (thickness)
              boxes.push([
                x,
                side === 'Top' ? y : y + pt(r.height) - thickness,
                w,
                thickness,
                color(s['border' + side + 'Color']),
              ])
          }
          for (const t of el.childNodes) {
            if (t.nodeType !== 3 || !t.textContent.trim()) continue
            const range = document.createRange()
            let line
            for (let i = 0; i < t.length; i++) {
              range.setStart(t, i)
              range.setEnd(t, i + 1)
              const b = range.getBoundingClientRect()
              if (!b.width) continue
              const top = pt(b.top - origin.top)
              if (!line || line.y !== top) {
                line = {
                  x: pt(b.left - origin.left),
                  y: top,
                  size: parseFloat(s.fontSize) * 0.96,
                  bold: Number(s.fontWeight) >= 600,
                  serif: s.fontFamily.includes('Georgia'),
                  color: color(s.color),
                  text: '',
                }
                lines.push(line)
              }
              line.text += s.textTransform === 'uppercase' ? t.data[i].toUpperCase() : t.data[i]
              line.width = pt(b.right - origin.left) - line.x
            }
          }
        }
        // Adjacent cell borders are a single rule in print. Avoid four DOM frames per row.
        const joined = []
        for (const box of boxes) {
          const left = joined.findLast(
            (b) =>
              b[1] === box[1] && b[3] === box[3] && b[4] === box[4] && Math.abs(b[0] + b[2] - box[0]) < 0.03,
          )
          if (left) left[2] = box[0] + box[2] - left[0]
          else joined.push(box)
        }
        return { boxes: joined, lines }
      }),
    )
    await writeFile('dist/' + name + '.layout.json', JSON.stringify({ schema: 1, renderer: 1, pages }))
  } finally {
    await page.emulateMedia({ media: null })
  }
}
