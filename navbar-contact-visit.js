(function initNavbarContactVisit() {
    const visitKey = "winter-ux:nav-contact-seen";
    const firstVisitClass = "navbar-contact-first-visit";

    try {
        if (sessionStorage.getItem(visitKey) === "true") return;
        sessionStorage.setItem(visitKey, "true");
    } catch {
        return;
    }

    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const root = document.documentElement;
    root.classList.add(firstVisitClass);

    window.addEventListener("pageshow", event => {
        if (event.persisted) root.classList.remove(firstVisitClass);
    });

    window.addEventListener("focusin", event => {
        if (event.target.closest(".navbar-email")) root.classList.remove(firstVisitClass);
    });

    window.addEventListener("DOMContentLoaded", () => {
        if (!document.querySelector(".landing-hero")) return;
        window.setTimeout(() => {
            if (!document.querySelector(".navbar-contact-ready")) root.classList.remove(firstVisitClass);
        }, 4000);
    }, { once: true });
})();
