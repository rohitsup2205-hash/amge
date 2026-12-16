import {Actor} from 'apify'
import {audit, checkBudget} from './audit.js'

await Actor.main(async () => {
  const report = audit(await Actor.getInput() ?? {})
  checkBudget(Actor.getChargingManager(), report.length)
  const counts = {}
  for (const row of report) counts[row.status] = (counts[row.status] ?? 0) + 1
  const dataset = await Actor.openDataset()
  if ((await dataset.getInfo()).itemCount) throw Error('Use a fresh run to prevent duplicate output')
  await Actor.pushData(report)
  if ((await dataset.getInfo()).itemCount !== report.length) throw Error('Incomplete report')
  await Actor.setValue('OUTPUT', {records:report.length, counts, reviewRows:report.filter(row => row.needsReview).length})
})
