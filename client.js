window.__ModuleLoader__.load({
  id: 'dsh-always-on-top',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const ENDPOINT = 'http://127.0.0.1:47321'

    function ask(path) {
      return fetch(ENDPOINT + path, { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null })
        .then(function (j) { return j && typeof j.topmost === 'boolean' ? j.topmost : null })
        .catch(function () { return null })
    }

    function PinIcon() {
      return h(
        'svg',
        { width: 13, height: 13, viewBox: '0 0 16 16', 'aria-hidden': true, style: { display: 'block', flex: '0 0 auto' } },
        h('path', {
          d: 'M9.4 1.3 14.7 6.6 13.3 8 12 7.4 9.4 10 9.6 13 8.4 14.2 5.1 10.9 1.9 14.1 1.5 13.7 4.7 10.5 1.3 7.1 2.5 5.9 5.5 6.1 8.1 3.5 7.5 2.2Z',
          fill: 'currentColor',
        })
      )
    }

    function TopmostToggle() {
      const [on, setOn] = React.useState(null)
      const [busy, setBusy] = React.useState(false)

      React.useEffect(function () {
        let live = true
        ask('/state').then(function (v) { if (live) setOn(v) })
        function onFocus() { ask('/state').then(function (v) { if (live) setOn(v) }) }
        window.addEventListener('focus', onFocus)
        return function () {
          live = false
          window.removeEventListener('focus', onFocus)
        }
      }, [])

      const click = function () {
        if (busy) return
        setBusy(true)
        ask('/toggle').then(function (v) {
          setOn(v)
          setBusy(false)
        })
      }

      const active = on === true
      const unknown = on === null

      return h(
        'button',
        {
          type: 'button',
          onClick: click,
          disabled: busy,
          'aria-pressed': active,
          title: unknown
            ? '窗口置顶：连不上（host 服务没响应？）'
            : active
              ? '窗口置顶：开 — 点击关闭'
              : '窗口置顶：关 — 点击开启',
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            height: 26,
            padding: '0 8px',
            borderRadius: 8,
            border: '1px solid ' + (active ? 'var(--dsw-alias-brand-primary)' : 'transparent'),
            background: active
              ? 'color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent)'
              : 'transparent',
            color: active ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-label-secondary)',
            fontSize: 12,
            lineHeight: 1,
            fontFamily: 'inherit',
            cursor: busy ? 'default' : 'pointer',
            opacity: busy ? 0.6 : unknown ? 0.55 : 1,
            transition: 'color .15s, background .15s, border-color .15s',
          },
        },
        h(PinIcon),
        h('span', null, '置顶')
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.input.left', function () {
          return ctx.slots.register(
            { name: 'conversation.input.left', id: 'always-on-top', order: 50 },
            TopmostToggle
          )
        })
      },
    }
  },
})
