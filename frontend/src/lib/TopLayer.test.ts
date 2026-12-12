import { describe, expect, it } from 'vitest'
import { type PopoverTarget, TopLayer } from './TopLayer'

// popover が使えるブラウザの要素の代わり。出し入れの順を記録する
class FakePopover implements PopoverTarget {
  readonly #calls: string[] = []
  #open: boolean

  constructor(open: boolean) {
    this.#open = open
  }

  get calls(): readonly string[] {
    return this.#calls
  }

  showPopover(): void {
    this.#calls.push('show')
    this.#open = true
  }

  hidePopover(): void {
    this.#calls.push('hide')
    this.#open = false
  }

  matches(selector: string): boolean {
    return selector === ':popover-open' && this.#open
  }
}

describe('TopLayer.sync', () => {
  it('shows a closed popover', () => {
    const element = new FakePopover(false)
    new TopLayer().sync(element, true)
    expect(element.calls).toEqual(['show'])
  })

  // あとから開いたシートより上に出すため、出ているときも入れ直す
  it('re-inserts an open popover so it comes to the front', () => {
    const element = new FakePopover(true)
    new TopLayer().sync(element, true)
    expect(element.calls).toEqual(['hide', 'show'])
  })

  it('hides an open popover', () => {
    const element = new FakePopover(true)
    new TopLayer().sync(element, false)
    expect(element.calls).toEqual(['hide'])
  })

  it('does nothing to a closed popover when closing', () => {
    const element = new FakePopover(false)
    new TopLayer().sync(element, false)
    expect(element.calls).toEqual([])
  })

  // 古いブラウザでは `:popover-open` を渡すと例外になる。渡さずに何もしない
  it('does nothing when the browser has no popover support', () => {
    const element: PopoverTarget = {
      matches: () => {
        throw new SyntaxError("':popover-open' is not a valid selector.")
      },
    }
    expect(() => new TopLayer().sync(element, true)).not.toThrow()
    expect(() => new TopLayer().sync(element, false)).not.toThrow()
  })
})
