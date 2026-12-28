/**
 * The dark ground the footer stands on, coming up over a page's last band
 * when that band is not dark already.
 */
export function Foot() {
  return (
    <div
      aria-hidden
      className="ground-sheet relative -mt-[34px] h-14 rounded-t-[34px]"
    />
  );
}
