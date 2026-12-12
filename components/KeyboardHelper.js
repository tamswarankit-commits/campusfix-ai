"use client";
import { useEffect } from "react";

// On phones the on-screen keyboard can cover the field being typed in.
// When a field gets focus (and whenever the keyboard changes the visible area),
// scroll it so it sits clearly inside the visible part of the screen.
export default function KeyboardHelper() {
  useEffect(() => {
    const isField = (el) =>
      el &&
      (el.tagName === "TEXTAREA" || el.tagName === "SELECT" ||
        (el.tagName === "INPUT" && !["checkbox", "radio", "button", "submit", "range", "file"].includes(el.type)));

    let timer;
    const reveal = () => {
      const el = document.activeElement;
      if (!isField(el)) return;
      const vv = window.visualViewport;
      const visibleTop = (vv ? vv.offsetTop : 0) + 72; // below the sticky top bar
      const visibleBottom = (vv ? vv.offsetTop + vv.height : window.innerHeight) - 16;
      const r = el.getBoundingClientRect();
      const fits = r.height < visibleBottom - visibleTop;
      if (r.top < visibleTop || (fits ? r.bottom > visibleBottom : r.top > visibleBottom - 60)) {
        el.scrollIntoView({ block: fits ? "center" : "start", behavior: "smooth" });
      }
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(reveal, 300); // wait for the keyboard animation
    };

    document.addEventListener("focusin", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    window.addEventListener("resize", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("focusin", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return null;
}
