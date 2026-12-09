import { useEffect } from "react";
import { useRouter } from "next/router";
import Portfolio from "@/components/mobixa/Portfolio";
import { NAV } from "@/components/mobixa/portfolioData";

const sectionIds = new Set(NAV.map(([id]) => id));
const pathFor = (id) => id === "top" ? "/" : `/${id}`;

export default function PortfolioPage({ section }) {
  const router = useRouter();
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (sectionIds.has(hash) || hash === "top") {
      router.replace(pathFor(hash), undefined, { scroll: false });
      return;
    }
    if (!section) {
      window.scrollTo(0, 0);
      return;
    }
    const target = document.getElementById(section === "customers" ? "features" : section);
    target?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [router, section]);

  function navigate(event) {
    if (
      event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)
    ) return;
    const id = event.target.closest('a[href^="#"]')?.getAttribute("href")?.slice(1);
    if (!sectionIds.has(id) && id !== "top") return;
    event.preventDefault();
    if (pathFor(id) === router.asPath) {
      if (id === "top") window.scrollTo(0, 0);
      else document.getElementById(id === "customers" ? "features" : id)?.scrollIntoView();
      return;
    }
    router.push(pathFor(id), undefined, { scroll: false });
  }

  return <div onClick={navigate}><Portfolio key={section ?? "home"} section={section} /></div>;
}
