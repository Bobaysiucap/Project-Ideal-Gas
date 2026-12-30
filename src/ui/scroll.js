/**
 * Cuộn một danh sách trong tấm bảng: con lăn chuột trên máy tính, vuốt ngón tay (hoặc kéo chuột) trên điện thoại.
 *   const scroller = makeScrollable(page, list, { top: 62, height: 510, getContentHeight: () => h });
 *   scroller.refresh() sau khi đổi nội dung; scroller.reset() để về đầu.
 */
export function makeScrollable(page, list, { top, height, getContentHeight }) {
  let scroll = 0;
  let lastY = null;
  let pointer = null;

  const apply = () => {
    const min = Math.min(0, height - getContentHeight());
    scroll = Math.max(min, Math.min(0, scroll));
    list.y = top + scroll;
  };
  page.on('wheel', (e) => { scroll -= e.deltaY * 0.6; apply(); });

  const localY = (e) => page.toLocal(e.global).y;
  page.on('pointerdown', (e) => { pointer = e.pointerId; lastY = localY(e); });
  page.on('globalpointermove', (e) => {
    if (lastY === null || e.pointerId !== pointer) return;
    const y = localY(e);
    scroll += y - lastY;
    lastY = y;
    apply();
  });
  const end = () => { lastY = null; };
  for (const type of ['pointerup', 'pointerupoutside', 'pointercancel']) page.on(type, end);

  return {
    refresh: apply,
    reset() { scroll = 0; lastY = null; apply(); },
  };
}
