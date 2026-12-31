const semver = require('node:module').createRequire(process.argv[2])('semver')
const [groups, records] = JSON.parse(require('node:fs').readFileSync(0, 'utf8'))
function affected(version, record) {
  if (record.versions?.includes(version)) return true
  for (const range of record.ranges || []) {
    if (range.type === 'GIT') continue
    let open = false
    for (const event of range.events) {
      if (event.introduced)
        open = event.introduced === '0' || semver.gte(version, event.introduced)
      else {
        if (
          open &&
          (event.last_affected
            ? semver.lte(version, event.last_affected)
            : semver.lt(version, event.fixed || event.limit))
        )
          return true
        open = false
      }
    }
    if (open) return true
  }
  return false
}
for (const [group, items] of Object.entries(groups)) {
  const hits = new Set()
  for (const [name, version] of items) {
    if (!semver.valid(version))
      throw Error('Unsupported lock entry: ' + name + '@' + version)
    for (const [pkg, id, record] of records)
      if (pkg === name && affected(version, record))
        hits.add(name + '@' + version + ' ' + id)
  }
  console.log(group, items.length, 'entries,', hits.size, 'matches')
  for (const hit of hits) console.log(hit)
  if (hits.size) process.exitCode = 1
}
