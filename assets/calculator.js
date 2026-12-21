// Match the extension's long-term single-family rental model (src/lib/model.ts).
// Taxes and insurance use monthly amounts in this stand-alone website calculator.
function calculateRental(input) {
  const bounds = {
    price: [1, 1e9], rent: [1, 1e7], down: [0, 100], apr: [0, 25], years: [1, 40],
    closing: [0, 100], rehab: [0, 1e9], tax: [0, 1e7], insurance: [0, 1e7],
    hoa: [0, 1e7], other: [0, 1e7], vacancy: [0, 100], management: [0, 100],
    maintenance: [0, 100], capex: [0, 100]
  }
  for (const [key, [min, max]] of Object.entries(bounds)) {
    if (!Number.isFinite(input[key]) || input[key] < min || input[key] > max) return null
  }
  if (!Number.isInteger(input.years)) return null

  const downPayment = input.price * input.down / 100
  const principal = input.price - downPayment
  const months = input.years * 12
  const rate = input.apr / 1200
  const mortgage = principal === 0 ? 0 : rate === 0 ? principal / months
    : principal * rate / -Math.expm1(-months * Math.log1p(rate))
  const costs = [input.vacancy, input.management, input.maintenance].map(percent => input.rent * percent / 100)
    .concat(input.tax, input.insurance, input.hoa, input.other)
  const operating = costs.reduce((total, amount) => total + amount, 0)
  const noi = costs.reduce((total, amount) => total - amount, input.rent)
  const reserve = input.rent * input.capex / 100
  const cashFlow = noi - reserve - mortgage
  const cashNeeded = downPayment + input.price * input.closing / 100 + input.rehab
  return {
    cashFlow, cashNeeded, operating, noi, reserve, mortgage,
    coc: cashNeeded > 0 ? cashFlow * 1200 / cashNeeded : null,
    cap: noi * 1200 / input.price,
    dscr: mortgage > 0 ? noi / mortgage : null,
    yield: input.rent * 1200 / input.price
  }
}

if (typeof module !== 'undefined') module.exports = { calculateRental }

if (typeof document !== 'undefined') {
  const form = document.querySelector('#cash-flow-form')
  if (form) {
    document.getElementById('calculate-button').disabled = false
    const status = document.getElementById('calc-status')
    const outputs = Object.fromEntries([...document.querySelectorAll('[id^="result-"]')]
      .map(node => [node.id.replace('result-', ''), node]))
    const money = new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'USD', maximumFractionDigits: 0
    })
    const percent = new Set(['coc', 'cap', 'yield'])
    function show(message) {
      const values = Object.fromEntries([...form.querySelectorAll('input[name]')]
        .map(input => [input.name, input.valueAsNumber]))
      const result = form.checkValidity() ? calculateRental(values) : null
      for (const [key, node] of Object.entries(outputs)) {
        const value = result?.[key]
        node.classList.remove('pos', 'neg')
        if (value == null) {
          node.value = result ? 'N/A' : '—'
        } else if (percent.has(key)) {
          node.value = `${value.toFixed(2)}%`.replace('-', '−')
        } else if (key === 'dscr') {
          node.value = `${value.toFixed(2)}x`.replace('-', '−')
        } else {
          const sign = key === 'cashFlow' && value > 0 ? '+' : ''
          node.value = `${sign}${money.format(value)}`.replace('-', '−')
        }
      }
      if (result && result.cashFlow !== 0) outputs.cashFlow.classList.add(result.cashFlow > 0 ? 'pos' : 'neg')
      status.textContent = result ? message : 'Complete all required fields with valid amounts to see an estimate. Unknown expenses should not be entered as zero.'
    }
    form.addEventListener('input', () => show('Estimate updated. Verify the assumptions for your property before buying.'))
    form.addEventListener('submit', event => {
      event.preventDefault()
      show('Estimate updated. Verify the assumptions for your property before buying.')
      if (matchMedia('(max-width: 860px)').matches) {
        document.getElementById('results-heading').scrollIntoView({ block: 'start' })
      }
    })
    form.addEventListener('reset', () => queueMicrotask(() => show('Illustrative example restored.')))
  }
}
