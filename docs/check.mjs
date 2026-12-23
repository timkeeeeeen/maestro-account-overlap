// Accept only plain DNS names. Never interpret a line as a URL or an email address.
function domain(line) {
  if (!/^[a-z0-9.-]+$/i.test(line)) return null
  const host = line.toLowerCase().replace(/\.$/, '')
  const parts = host.split('.')
  if (host.length > 253 || parts.length < 2 || !/^[a-z]{2,}$/.test(parts.at(-1))) return null
  if (!parts.every(x => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x) && !x.startsWith('xn--'))) return null
  return host.startsWith('www.') && parts.length > 2 ? host.slice(4) : host
}

function parse(text, name) {
  if (typeof text !== 'string' || text.length > 2_000_000) throw Error(name + ' needs under 2 million characters.')
  const entries = new Map()
  const lines = text.split(/\r\n?|\n/)
  let repeats = 0, count = 0
  for (const [i, line] of lines.entries()) {
    if (!line.trim()) continue
    if (++count > 25000) throw Error(name + ' exceeds 25,000 rows.')
    const key = domain(line.trim())
    if (!key) throw Error(name + ', line ' + (i+1) + ' needs a plain domain. Remove headers, names, email addresses, and URLs.')
    if (entries.has(key)) repeats++
    else entries.set(key, i+1)
  }
  if (!entries.size) throw Error('Add at least one domain to ' + name + '.')
  return {entries, repeats}
}

function* parents(host) {
  for (let i=host.indexOf('.'); i!==-1; i=host.indexOf('.',i+1)) {
    const parent = host.slice(i+1)
    if (!parent.includes('.')) break
    yield parent
  }
}

export function compare(targets, exclusions) {
  const a = parse(targets,'Sales list')
  const b = parse(exclusions,'Exclusions')
  const children = new Map()
  for (const host of b.entries.keys()) {
    for (const parent of parents(host)) if (a.entries.has(parent) && !children.has(parent)) children.set(parent,host)
  }
  const rows = []
  for (const [host, line] of a.entries) {
    const exact = b.entries.has(host)
    const match = exact ? host : [...parents(host)].find(h => b.entries.has(h)) || children.get(host)
    rows.push({host, line, status:exact ? 'Exclude' : match ? 'Review' : 'Unmatched', example:match || ''})
  }
  return {rows, duplicates:a.repeats, repeatedExclusions:b.repeats}
}

export function report(result) {
  return ['domain,sales_line,status,example_exclusion',...result.rows.map(r =>
    [r.host,r.line,r.status,r.example].join(','))].join('\r\n')+'\r\n'
}
