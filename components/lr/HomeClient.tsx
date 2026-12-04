"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/**
 * Behaviour for the home page markup (components/lr/HomeSections.tsx): hero intro, services accordion, journey progress, stacked project cards and the
 * "service" prefill for the contact form. Generic reveals live in LrFx.
 */
export default function HomeClient() {
  useEffect(() => {
    let teardown: (() => void) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Wait for React to finish hydrating the page before GSAP touches the DOM.
    const start = () => { timer = setTimeout(() => { teardown = init(); }, 250); };
    const init = (): (() => void) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const $ = <T extends HTMLElement = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
    const $$ = <T extends HTMLElement = HTMLElement>(s: string, c: ParentNode = document) => Array.from(c.querySelectorAll<T>(s));
    const cleanups: Array<() => void> = [];
    const on = <K extends keyof DocumentEventMap>(t: Document | HTMLElement | Window, ev: string, fn: (e: never) => void, o?: AddEventListenerOptions) => {
      t.addEventListener(ev, fn as EventListener, o);
      cleanups.push(() => t.removeEventListener(ev, fn as EventListener, o));
    };

    /* ---------- accordion ---------- */
    const items = $$(".acc .item");
    const openItem = (item: HTMLElement, open: boolean) => {
      items.forEach((it) => {
        const isOn = it === item && open;
        it.classList.toggle("open", isOn);
        $("button", it)?.setAttribute("aria-expanded", String(isOn));
      });
    };
    items.forEach((it) => on($("button", it) as HTMLElement, "click", () => openItem(it, !it.classList.contains("open"))));
    let refreshT: ReturnType<typeof setTimeout>;
    const acc = $(".acc");
    if (acc) {
      on(acc, "transitionend", ((e: TransitionEvent) => {
        if (e.propertyName !== "grid-template-rows") return;
        clearTimeout(refreshT);
        refreshT = setTimeout(() => ScrollTrigger.refresh(), 60);
      }) as never);
    }
    cleanups.push(() => clearTimeout(refreshT));

    /* ---------- links to a service open its row; data-service pre-selects the form ---------- */
    on(document, "click", ((e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-service]");
      if (a) {
        const sel = $<HTMLSelectElement>("#f-service");
        if (sel) sel.value = a.dataset.service || "";
      }
    }) as never);

    /* ---------- journey progress ---------- */
    const steps = $$(".step");
    const navSteps = $$(".steps-nav li");
    const setStep = (i: number) => {
      steps.forEach((s, k) => s.classList.toggle("on", k === i));
      navSteps.forEach((s, k) => s.classList.toggle("on", k === i));
    };

    /* ---------- hero ---------- */
    const hero = $(".hero[data-home-hero]");
    const ctx = gsap.context(() => {
      steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: "top 55%", end: "bottom 55%", onToggle: (t) => { if (t.isActive) setStep(i); } }));
      if (!hero || reduced) return;

      const copy = $(".slide-copy", hero) as HTMLElement;
      const split = SplitText.create($(".title", copy) as HTMLElement, { type: "words", mask: "words", wordsClass: "w" });
      split.masks.forEach((m) => { const e = m as HTMLElement; e.style.paddingBottom = ".12em"; e.style.marginBottom = "-.12em"; e.style.verticalAlign = "top"; });
      const parts = [$(".eyebrow", copy), $(".lead", copy)];
      const enter = () =>
        gsap.timeline()
          .fromTo(split.words, { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.04 }, 0)
          .fromTo(parts, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.18 }, 0.15);
      const zoom = () => gsap.fromTo($(".slide-bg img", hero), { scale: 1.14 }, { scale: 1, duration: 7.5, ease: "power2.out", overwrite: "auto" });
      const stage = $(".stage", hero) as HTMLElement;

      /* intro */
      gsap.set(split.words, { yPercent: 115 });
      gsap.set(parts, { autoAlpha: 0 });
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .from(stage, { clipPath: "inset(7% 5% 7% 5% round 48px)", duration: 1.5, clearProps: "clipPath" }, 0)
        .add(() => { zoom(); }, 0)
        .add(enter(), 0.3)
        .from(".bar-row>*", { y: -30, autoAlpha: 0, duration: 1, stagger: 0.08, clearProps: "transform,opacity,visibility" }, 0.45)
        .from(".hero .actions", { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08, clearProps: "transform,opacity,visibility" }, 0.7)
        .from(".hero .feature", { x: 50, autoAlpha: 0, duration: 1.2, clearProps: "transform,opacity,visibility" }, 0.9);

      /* hero recedes as the page scrolls over it */
      gsap.to(stage, { scale: 0.93, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero .slides", { yPercent: 12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero .copy", { y: -60, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: hero, start: "40% top", end: "bottom top", scrub: true } });

      /* stacked project cards */
      const cards = $$(".project");
      gsap.matchMedia().add("(min-height:561px)", () => {
        cards.forEach((card, i) => {
          gsap.fromTo($(".shot img", card), { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top 15%", scrub: true } });
          const next = cards[i + 1];
          if (!next) return;
          gsap.to($(".project-in", card), { scale: 0.93 - (cards.length - 2 - i) * 0.025, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top 120px", scrub: true } });
        });
      });
      gsap.to(".rail i", { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 60%", end: "bottom 60%", scrub: true } });
    });

    return () => {
      cleanups.forEach((c) => c());
      ctx.revert();
    };
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => { clearTimeout(timer); window.removeEventListener("load", start); teardown?.(); };
  }, []);

  return null;
}
