import {parse} from 'csv-parse/sync'

const clean = value => value.trim().toLowerCase()
const safe = value => /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(value) ? "'" + value : value

export function audit({csv, skuColumn, compareColumns, ignoreCase = false} = {}) {
  if (typeof csv !== 'string' || !csv.trim() || Buffer.byteLength(csv) > 2000000)
    throw Error('Supply a CSV up to 2 MB')
  if (typeof ignoreCase !== 'boolean') throw Error('ignoreCase must be boolean')
  let rows
  try {
    rows = parse(csv, {bom:true, skip_empty_lines:true, to:10002,
      max_record_size:64000, cast(value, context) {
        if (context.index >= 100) throw Error()
        return value
      }})
  } catch {
    throw Error('Check CSV quoting, consistent columns, 100-column and 64k record limits')
  }
  if (rows.length < 2 || rows.length > 10001) throw Error('Expected header and 1–10,000 records')
  const headers = rows.shift().map(clean)
  if (headers.some(h => h.length > 64 || /[\x00-\x1f]/.test(h)) || headers.includes('') || new Set(headers).size !== headers.length)
    throw Error('Provide unique, nonempty headers')
  function index(name) {
    if (typeof name !== 'string' || !headers.includes(clean(name))) throw Error('Requested column missing')
    return headers.indexOf(clean(name))
  }
  const sku = index(skuColumn ?? ['variant sku','sku'].find(h => headers.includes(h)))
  const fields = compareColumns ?? ['variant price','price','variant barcode','barcode'].filter(h => headers.includes(h))
  if (!Array.isArray(fields) || fields.length > 8) throw Error('Choose up to eight comparison columns')
  const cols = fields.map(index)
  if (new Set([sku,...cols]).size !== cols.length+1) throw Error('Select distinct non-SKU fields')

  const barcodes = new Map()
  const groups = new Map()
  const records = rows.map((row,i) => {
    const value = row[sku].trim()
    const key = ignoreCase ? clean(value) : value
    const values = cols.map(c => row[c].trim())
    if ([value,...values].some(v => v.length > 512)) throw Error('Selected cell exceeds 512 characters')
    let group = groups.get(key)
    if (!group) {
      group = {first:i+1, count:0, seen:cols.map(() => new Set())}
      if (key) groups.set(key,group)
    }
    group.count++
    values.forEach((v,j) => group.seen[j].add(v))
    const issues = []
    const barcodeGroups = []
    values.forEach((v,j) => {
      const field = headers[cols[j]]
      if (!v) issues.push('missing: ' + field)
      else if (['price','variant price'].includes(field) && !/^[0-9]+(?:[.][0-9]+)?$/.test(v))
        issues.push('invalid price: ' + field)
      else if (key && ['barcode','variant barcode'].includes(field)) {
        if (!barcodes.has(v)) barcodes.set(v,new Set())
        const owners = barcodes.get(v)
        owners.add(key)
        barcodeGroups.push({field,owners})
      }
    })
    return {record:i+1, value, values, group, issues, barcodeGroups}
  })
  const report = records.map(({record,value,values,group,issues,barcodeGroups}) => {
    for (const {field,owners} of barcodeGroups)
      if (owners.size > 1) issues.push('shared barcode: ' + field)
    const conflicts = cols.filter((_,j) => group.seen[j].size > 1).map(c => headers[c])
    const status = !value ? 'missing' : group.count === 1 ? 'unique' : conflicts.length ? 'conflict' : 'duplicate'
    return {record, sku:safe(value), status, firstRecord:group.first, occurrences:group.count,
      needsReview:status !== 'unique' || issues.length > 0, issues:JSON.stringify(issues),
      conflicts:JSON.stringify(conflicts), compared:JSON.stringify(Object.fromEntries(cols.map((c,j)=>[headers[c],values[j]])))}
  })
  if (Buffer.byteLength(JSON.stringify(report)) > 6000000) throw Error('Report exceeds 6 MB. Choose fewer columns or shorter headers.')
  return report
}

export function checkBudget(manager, size) {
  const event = 'apify-default-dataset-item'
  const info = manager.getPricingInfo()
  if (info.pricingModel !== 'PAY_PER_EVENT') return
  if (info.perEventPrices[event] !== 0.00045 || Object.keys(info.perEventPrices).some(k => k !== event))
    throw Error('Expected dataset item pricing of $0.45 per 1,000 rows only')
  if (manager.calculateMaxEventChargeCountWithinLimit(event) < size)
    throw Error('Run budget too small for complete report. Reduce the file size or review your limit.')
}
