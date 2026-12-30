import { animate } from "animejs";
/** Throws a copy of the product picture into the cart button. Does nothing when the button is off screen or motion is reduced. */
export function flyToCart(from: Element | null | undefined) {
  const cart = document.getElementById("cart-link");
  if (!from || !cart || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect(), b = cart.getBoundingClientRect();
  if (b.bottom < 0 || a.bottom < 0) return;
  const copy = from.cloneNode(true) as HTMLElement;
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: "60", pointerEvents: "none", margin: "0" });
  document.body.append(copy);
  animate(copy, {
    translateX: { to: b.left + b.width / 2 - a.left - a.width / 2, ease: "inQuad" }, translateY: { to: b.top + b.height / 2 - a.top - a.height / 2, ease: "outQuad" },
    scale: { to: 0.06, ease: "inOutQuad" }, rotate: { to: 25, ease: "linear" }, duration: 750, onComplete: () => { copy.remove(); },
  });
}
