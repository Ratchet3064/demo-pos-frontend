// Chart colours and chrome (validated categorical slots 1 and 2: blue, orange). Series colours
// are only for marks; all text uses the normal text colours. Orange is below 3:1 contrast on
// white, so every chart with it also has a legend and a table view.
export const SERIES = Object.freeze({
  revenue: '#257de0',
  profit: '#f47230',
  margin: '#257de0',
})

export const CHROME = Object.freeze({
  grid: '#e7e7e7',
  axis: '#c2c2c2',
  tick: '#666666',
  surface: '#ffffff',
  cursor: 'rgba(11, 11, 11, 0.04)',
})

/**
 * Tick formatter for an axis whose largest value is `max`, one style per axis: in full below
 * 10,000 (0 / 2,500 / 5,000), in thousands above (0 / 7K / 14K), in millions from 1,000,000.
 */
export function axisFormatter(max) {
  const abs = Math.abs(max)
  if (abs >= 1_000_000) return (v) => (v === 0 ? '0' : `${+(v / 1_000_000).toFixed(1)}M`)
  if (abs >= 10_000) return (v) => (v === 0 ? '0' : `${+(v / 1_000).toFixed(1)}K`)
  return (v) => Number(v).toLocaleString('en-LK')
}
