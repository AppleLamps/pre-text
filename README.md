# Pretext Shrinkwrap Demo

A visual demo showing how [@chenglou/pretext](https://github.com/chenglou/pretext) produces tighter chat bubbles than CSS `fit-content`.

## The problem

CSS `fit-content` wraps text at the container's max-width, then sizes the element to the widest line… but that widest line is often shorter than the max-width by a lot, and the *other* lines are even shorter. The result: bubbles with dead space on the right edge.

Pretext solves this by measuring actual glyph widths with `walkLineRanges()`, finding the widest rendered line, and setting the bubble width to exactly that. Zero wasted pixels.

## What this demo does

Two side-by-side columns render the same 106-message conversation. The left column uses standard CSS `fit-content` sizing. The right column uses Pretext's `prepareWithSegments` + `walkLineRanges` to compute the tightest possible width for each bubble.

After rendering, the demo measures every CSS bubble, compares it to the Pretext-computed width, and overlays a hatched red indicator showing the wasted pixels. A sticky stats bar at the top aggregates the totals.

## Running locally

```bash
npm install
npm run dev
```

## Building for production

```bash
npm run build
```

Output goes to `dist/`. Deploy anywhere that serves static files… Vercel auto-detects Vite with zero config.

## How the shrinkwrap works

```ts
const prepared = prepareWithSegments(text, '16px Inter')

let maxLineWidth = 0
walkLineRanges(prepared, maxBubbleWidth - padding, (line) => {
  if (line.width > maxLineWidth) maxLineWidth = line.width
})

const tightWidth = Math.ceil(maxLineWidth) + padding
```

That's it. `prepareWithSegments` measures the text, `walkLineRanges` walks the line breaks at a given container width, and you pull the widest line's pixel width. The bubble gets sized to exactly that.

## Stack

Vite, TypeScript, [@chenglou/pretext](https://github.com/chenglou/pretext), vanilla DOM. No frameworks.
