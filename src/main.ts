import { prepareWithSegments, walkLineRanges, layout } from '@chenglou/pretext'
import { messages } from './data'
import './style.css'

const FONT = '16px Inter'
const LINE_HEIGHT = 24
const MAX_BUBBLE_WIDTH = 320
const H_PAD = 24 // 12px padding each side
const V_PAD = 16 // 8px padding top + bottom

// ── Wait for Inter to load, then render ──────────────────────────
document.fonts.ready.then(() => {
  renderColumns()
})

// ── Render both columns ──────────────────────────────────────────
function renderColumns() {
  const cssCol = document.getElementById('css-messages')!
  const ptCol = document.getElementById('pretext-messages')!

  const totalMessages = messages.length

  for (const msg of messages) {
    // Prepare text with Pretext
    const prepared = prepareWithSegments(msg.text, FONT)

    // ── CSS column: standard fit-content bubble ──
    const cssBubble = document.createElement('div')
    cssBubble.className = `bubble ${msg.sent ? 'sent' : 'received'}`
    cssBubble.textContent = msg.text
    cssCol.appendChild(cssBubble)

    // ── Pretext column: shrinkwrapped bubble ──
    // Find the widest line to get the tightest possible width
    let maxLineWidth = 0
    walkLineRanges(prepared, MAX_BUBBLE_WIDTH - H_PAD, (line) => {
      if (line.width > maxLineWidth) maxLineWidth = line.width
    })

    const tightWidth = Math.ceil(maxLineWidth) + H_PAD
    const { height: _height, lineCount: _lineCount } = layout(prepared, MAX_BUBBLE_WIDTH - H_PAD, LINE_HEIGHT)

    const ptBubble = document.createElement('div')
    ptBubble.className = `bubble ${msg.sent ? 'sent' : 'received'}`
    ptBubble.style.width = `${tightWidth}px`
    ptBubble.style.maxWidth = `${MAX_BUBBLE_WIDTH}px`
    ptBubble.textContent = msg.text
    ptCol.appendChild(ptBubble)

    // Store Pretext width on the CSS bubble for waste calculation
    cssBubble.dataset.pretextWidth = String(tightWidth)
  }

  // After DOM settles, measure CSS bubbles and add waste indicators
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      let totalWaste = 0
      const cssBubbles = cssCol.querySelectorAll<HTMLElement>('.bubble')

      cssBubbles.forEach((bubble) => {
        const cssWidth = bubble.offsetWidth
        const pretextWidth = parseInt(bubble.dataset.pretextWidth || '0', 10)
        const waste = Math.max(0, cssWidth - pretextWidth)
        totalWaste += waste

        if (waste > 2) {
          const indicator = document.createElement('div')
          indicator.className = 'waste-indicator'
          indicator.style.width = `${waste}px`
          indicator.title = `${waste}px wasted`
          bubble.style.position = 'relative'
          bubble.appendChild(indicator)
        }
      })

      // Update stats bar
      const wasteEl = document.getElementById('total-waste')
      const avgEl = document.getElementById('avg-waste')
      const countEl = document.getElementById('msg-count')
      if (wasteEl) wasteEl.textContent = `${totalWaste.toLocaleString()}px`
      if (avgEl) avgEl.textContent = `${(totalWaste / totalMessages).toFixed(1)}px`
      if (countEl) countEl.textContent = String(totalMessages)
    })
  })
}
