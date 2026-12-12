// popover を出し入れする要素（HTMLElement が満たす。popover が使えないブラウザでは showPopover・hidePopover がない）
export interface PopoverTarget {
  showPopover?: () => void
  hidePopover?: () => void
  matches(selector: string): boolean
}

export interface TopLayerSync {
  // open なら最前面（top layer）に出し、そうでなければ引っ込める
  sync(element: PopoverTarget, open: boolean): void
}

// トーストと労いの演出（screens.md §4・§7）を、項目のシート（モーダルの dialog）より上に出す。出すたびに最前面へ入れ直す
// popover が使えないブラウザ（iOS 17 より前の Safari など）では何もしない。そこでは `:popover-open` を matches に渡すだけで例外になるため。
// 要素は popover 属性が効かず、ふつうの固定の要素として出る（出していないときに画面を覆わないのは CSS 側で決める）。
// そのため、開いているシートの下に隠れて見えない。それでよいことにした（docs/decisions/0064）
export class TopLayer implements TopLayerSync {
  sync(element: PopoverTarget, open: boolean): void {
    if (typeof element.showPopover !== 'function' || typeof element.hidePopover !== 'function') return
    if (element.matches(':popover-open')) element.hidePopover()
    if (open) element.showPopover()
  }
}
