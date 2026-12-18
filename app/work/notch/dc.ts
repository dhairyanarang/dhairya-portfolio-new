// A small runtime for Claude Design ".dc" prototypes, so the approved Notch
// prototype (design/mockup/Main.dc.html in the Notch repo) runs here unchanged.
// Template: plain HTML with {{path}} bindings, <sc-if value>, <sc-for list as>,
// and on* attributes bound to functions returned by renderVals().
import morphdom from 'morphdom'

export class DCLogic {
  state: any = {}
  props: any
  _render: (() => void) | null = null
  constructor(props?: any) { this.props = props || {} }
  setState(o: any) {
    if (!o) return
    this.state = { ...this.state, ...(typeof o === 'function' ? o(this.state) : o) }
    this._render?.()
  }
  componentDidMount() {}
  componentWillUnmount() {}
  renderVals(): any { return {} }
}

const esc = (v: any) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const ONLY = /^\{\{\s*([\w.$]+)\s*\}\}$/

function lookup(scope: any[], path: string) {
  if (path === 'true') return true
  if (path === 'false') return false
  const [head, ...rest] = path.split('.')
  let base: any
  for (let i = scope.length - 1; i >= 0; i--) if (scope[i] && head in scope[i]) { base = scope[i][head]; break }
  for (const k of rest) base = base == null ? undefined : base[k]
  return base
}

type Fn = (...a: any[]) => any

export function mountDC(root: HTMLElement, template: string, Logic: new (p?: any) => DCLogic) {
  const tpl = document.createElement('template')
  tpl.innerHTML = template
  const inst = new Logic({})
  let handlers: Fn[] = []

  const interp = (txt: string, scope: any[]) => txt.replace(/\{\{\s*([\w.$]+)\s*\}\}/g, (_, p) => {
    const v = lookup(scope, p)
    return typeof v === 'function' ? '' : String(v ?? '')
  })

  const out = (node: Node, scope: any[]): string => {
    if (node.nodeType === 3) return esc(interp(node.textContent || '', scope)).replace(/&amp;(#?\w+;)/g, '&$1')
    if (node.nodeType !== 1) return ''
    const el = node as Element
    const tag = el.tagName.toLowerCase()
    if (tag === 'sc-if') {
      const m = (el.getAttribute('value') || '').match(ONLY)
      return m && lookup(scope, m[1]) ? kids(el, scope) : ''
    }
    if (tag === 'sc-for') {
      const m = (el.getAttribute('list') || '').match(ONLY)
      const list = (m && lookup(scope, m[1])) || []
      const as = el.getAttribute('as') || 'item'
      return (list as any[]).map((it, i) => kids(el, [...scope, { [as]: it, $index: i }])).join('')
    }
    let attrs = ''
    for (const a of Array.from(el.attributes)) {
      if (a.name.startsWith('hint-')) continue
      if (/^on/i.test(a.name)) {
        const m = a.value.match(ONLY)
        const fn = m && lookup(scope, m[1])
        if (typeof fn === 'function') { handlers.push(fn); attrs += ` data-dc-${a.name.slice(2).toLowerCase()}="${handlers.length - 1}"` }
        continue
      }
      if (a.name === 'value' && tag === 'input') { attrs += ` value="${esc(interp(a.value, scope))}"`; continue }
      attrs += ` ${a.name}="${esc(interp(a.value, scope))}"`
    }
    const inner = tag === 'template' ? '' : kids(el, scope)
    return `<${tagName(el)}${attrs}>${inner}</${tagName(el)}>`
  }
  const tagName = (el: Element) => el.namespaceURI === 'http://www.w3.org/2000/svg' ? el.localName : el.tagName.toLowerCase()
  const kids = (el: Element | DocumentFragment, scope: any[]) => Array.from(el.childNodes).map(n => out(n, scope)).join('')

  const host = document.createElement('div')
  root.appendChild(host)
  let queued = false
  const render = () => {
    if (queued) return
    queued = true
    queueMicrotask(() => {
      queued = false
      handlers = []
      const vals = inst.renderVals()
      const html = `<div>${kids(tpl.content, [vals])}</div>`
      morphdom(host, html, {
        onBeforeElUpdated: (from, to) => {
          // keep the caret in a focused text field
          if (from === document.activeElement && from.tagName === 'INPUT') { (to as HTMLInputElement).value = (from as HTMLInputElement).value }
          return !from.isEqualNode(to)
        },
      })
    })
  }
  inst._render = render

  const fire = (type: string) => (e: Event) => {
    let t = e.target as Element | null
    while (t && t !== root) {
      const id = t.getAttribute?.(`data-dc-${type}`)
      if (id != null) {
        const fn = handlers[+id]
        const me = e as MouseEvent
        fn?.({ target: e.target, currentTarget: t, clientX: me.clientX, clientY: me.clientY, nativeEvent: e,
          preventDefault: () => e.preventDefault(), stopPropagation: () => e.stopPropagation() })
        if (type === 'mouseenter' || type === 'mouseleave') return
        return
      }
      if (type === 'mouseenter' || type === 'mouseleave') return
      t = t.parentElement
    }
  }
  const types = ['click', 'mousedown', 'mouseup', 'mouseenter', 'mouseleave', 'change', 'input']
  const ls = types.map(ty => {
    const f = fire(ty === 'input' ? 'change' : ty)
    root.addEventListener(ty, f, ty === 'mouseenter' || ty === 'mouseleave')
    return [ty, f] as const
  })
  render()
  inst.componentDidMount()
  return {
    inst,
    destroy() {
      inst._render = null
      inst.componentWillUnmount()
      ls.forEach(([ty, f]) => root.removeEventListener(ty, f, ty === 'mouseenter' || ty === 'mouseleave'))
      host.remove()
    },
  }
}
