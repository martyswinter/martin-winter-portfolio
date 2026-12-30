let animateNavbarContact = true;
try {
    const visitKey = "winter-ux:nav-contact-seen";
    animateNavbarContact = sessionStorage.getItem(visitKey) !== "true";
    sessionStorage.setItem(visitKey, "true");
} catch {
    // The animation can still play when session storage is unavailable.
}
document.documentElement.classList.toggle("navbar-contact-seen", !animateNavbarContact);

// ===== Expansive Tile Accordion =====

const expansiveTiles = document.querySelectorAll(".expansive-tile");

expansiveTiles.forEach(tile => {

    const toggleButton = tile.querySelector(".tile-toggle");
    const closeButton = tile.querySelector(".tile-close");
    const body = tile.querySelector(".tile-body");

    // Texty tlačítka dle jazykové verze (z HTML, ne napevno)
    const moreLabel = toggleButton.textContent.trim();
    const lessLabel = closeButton ? closeButton.textContent.trim() : moreLabel;

    // Přepočítání výšky po načtení obrázků
    body.querySelectorAll("img").forEach(image => {
        image.addEventListener("load", () => {
            if (tile.classList.contains("expanded")) {
                body.style.maxHeight = body.scrollHeight + "px";
            }
        });
    });

    function openTile() {

        tile.classList.add("expanded");
        body.inert = false;

        // vypočítá aktuální výšku obsahu
        body.style.maxHeight = body.scrollHeight + "px";

        toggleButton.textContent = lessLabel;
        toggleButton.setAttribute("aria-expanded", "true");
    }


    function closeTile() {

        tile.classList.remove("expanded");

        body.style.maxHeight = "0px";

        toggleButton.textContent = moreLabel;
        toggleButton.setAttribute("aria-expanded", "false");

        if (body.contains(document.activeElement)) {
            toggleButton.focus();
        }
        body.inert = true;
    }


    toggleButton.addEventListener("click", () => {

        if (tile.classList.contains("expanded")) {
            closeTile();
        } else {
            openTile();
        }

    });


    if (closeButton) {

        closeButton.addEventListener("click", () => {
            closeTile();
        });

    }


    // Přepočítání výšky při změně velikosti obrazovky
    window.addEventListener("resize", () => {

        if (tile.classList.contains("expanded")) {

            body.style.maxHeight = body.scrollHeight + "px";

        }

    });

});


// Přepočítání po kompletním načtení obrázků
window.addEventListener("load", () => {

    document.querySelectorAll(".expansive-tile.expanded .tile-body")
        .forEach(body => {

            body.style.maxHeight = body.scrollHeight + "px";

        });

});

// ===== Mobile navigation =====
const burger = document.querySelector(".burger");
const menu = document.querySelector(".navbar-links");

const navLanguage = menu?.querySelector(".nav-language");
const navServices = menu?.querySelector(".nav-services");
const navDropdowns = [navLanguage, navServices].filter(Boolean);

function setMobileMenuOpen(open) {
    if (!menu || !burger) return;

    menu.classList.toggle("open", open);
    if (burger.hasAttribute("aria-controls")) {
        burger.setAttribute("aria-expanded", String(open));
    }
    if (!open) {
        navDropdowns.forEach(dropdown => {
            dropdown.open = false;
        });
    }
}

if (burger && menu) {
    burger.addEventListener("click", () => {
        setMobileMenuOpen(!menu.classList.contains("open"));
    });

    menu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => setMobileMenuOpen(false));
    });

    document.addEventListener("click", event => {
        navDropdowns.forEach(dropdown => {
            if (dropdown.open && !dropdown.contains(event.target)) {
                dropdown.open = false;
            }
        });

        if (menu.classList.contains("open") && !menu.contains(event.target) && !burger.contains(event.target)) {
            setMobileMenuOpen(false);
        }
    });

    if (navLanguage) {
        const mobileNav = window.matchMedia("(max-width: 768px)");

        function positionLanguage() {
            const hadFocus = navLanguage.contains(document.activeElement);
            setMobileMenuOpen(false);

            if (mobileNav.matches) {
                menu.append(navLanguage);
                if (hadFocus) burger.focus();
            } else {
                burger.before(navLanguage);
                if (hadFocus) navLanguage.querySelector("summary").focus();
            }
        }

        positionLanguage();
        mobileNav.addEventListener("change", positionLanguage);
    }

    if (navDropdowns.length) {
        document.addEventListener("keydown", event => {
            if (event.key !== "Escape" || event.defaultPrevented) return;

            const openDropdown = navDropdowns.find(dropdown => dropdown.open);
            if (openDropdown) {
                openDropdown.open = false;
                if (openDropdown.contains(document.activeElement)) {
                    openDropdown.querySelector("summary").focus();
                }
            } else if (menu.classList.contains("open") && burger.getClientRects().length) {
                setMobileMenuOpen(false);
                burger.focus();
            }
        });
    }
}

async function getContactRecaptchaToken(action) {
    const captcha = window.grecaptcha;
    const script = document.querySelector('script[src*="recaptcha/api.js?render="]');
    const siteKey = script && new URL(script.src).searchParams.get("render");

    if (!siteKey || typeof captcha?.execute !== "function" || typeof captcha.ready !== "function") {
        throw new Error("Verification could not load. Please reload the page and try again.");
    }

    await new Promise(resolve => captcha.ready(resolve));
    return captcha.execute(siteKey, { action });
}

// ===== Contact modal =====

const contactModal = document.querySelector("#contactModal");
const openContactButtons = document.querySelectorAll("#openContactModal, [data-contact-open]");

let activeContactButton = null;

if (contactModal && openContactButtons.length) {
    let previousOverflow = "";

    function openContactDialog(event) {

        if (contactModal.open) return;

        activeContactButton = event.currentTarget;
        previousOverflow = document.documentElement.style.overflow;

        contactModal.showModal();
        document.documentElement.style.overflow = "hidden";

        // Zavření mobilního menu
        setMobileMenuOpen(false);
    }

    openContactButtons.forEach(button => {
        button.addEventListener("click", openContactDialog);
    });

    // Zavření přes křížek, Cancel nebo Close
    contactModal.querySelectorAll("[data-contact-close]")
        .forEach(button => {

            button.addEventListener("click", () => {
                contactModal.close();
            });

        });

    // Zavření kliknutím na pozadí mimo modal
    contactModal.addEventListener("click", event => {

        if (event.target !== contactModal) return;

        const bounds = contactModal.getBoundingClientRect();

        const outsideModal =
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom;

        if (outsideModal) {
            contactModal.close();
        }

    });

    // Platí také při zavření klávesou Escape
    contactModal.addEventListener("close", () => {

        document.documentElement.style.overflow = previousOverflow;
        activeContactButton?.focus();
        activeContactButton = null;

    });

    const contactForm = contactModal.querySelector("#contact-form");

    if (contactForm) {

        const contactEmail = contactForm.querySelector("#contactEmail");
        const contactName = contactForm.querySelector("#contactName");
        const contactMessage = contactForm.querySelector("#contactMessage");
        const contactSubmit = contactForm.querySelector("#contactSubmit");

        const fields = [
            contactEmail,
            contactName,
            contactMessage
        ];

        const messages = {
            en: {
                contactEmail: "Please enter your email.",
                contactName: "Please enter your name.",
                contactMessage: "Please enter your message."
            },
            de: {
                contactEmail: "Bitte gib deine E-Mail-Adresse ein.",
                contactName: "Bitte gib deinen Namen ein.",
                contactMessage: "Bitte gib deine Nachricht ein."
            },
            cs: {
                contactEmail: "Je potřeba zadat platnou e-mailovou adresu.",
                contactName: "Chybí jméno nebo název firmy.",
                contactMessage: "Chybí text zprávy."
            }
        };

        const lang = document.documentElement.lang || 'en';
        const requiredMessages = messages[lang] || messages.en;
        const german = contactForm.elements.language?.value === "de";

        contactForm.noValidate = true;

        // Vytvoření chybových hlášek pod poli
        fields.forEach(input => {

            const error = document.createElement("span");

            error.className = "contact-field-error";
            error.id = `${input.id}Error`;
            error.hidden = true;
            error.setAttribute("aria-live", "polite");

            input.closest(".contact-field").append(error);

            const descriptions =
                input.getAttribute("aria-describedby") || "";

            input.setAttribute(
                "aria-describedby",
                `${descriptions} ${error.id}`.trim()
            );

        });

        function checkField(input) {

            input.setCustomValidity("");

            return input.validity.valid;

        }

        function validateField(input) {

            const valid = checkField(input);
            const field = input.closest(".contact-field");
            const error = document.getElementById(`${input.id}Error`);

            field.classList.toggle("has-error", !valid);
            input.setAttribute("aria-invalid", String(!valid));

            error.hidden = valid;

            error.textContent = valid
                ? ""
                : (input.validity.typeMismatch || input.validity.patternMismatch)
                    ? (lang === "cs" ? "Zadejte platnou e-mailovou adresu." : german ? "Bitte geben Sie eine gültige E-Mail-Adresse ein." : "Please enter a valid email address.")
                    : input.validity.tooLong
                        ? (german ? "Bitte kürzen Sie diesen Text." : "Please shorten this text.")
                        : requiredMessages[input.id];

            return valid;

        }

        function updateSubmitState() {

            const results = fields.map(checkField);

            contactSubmit.disabled =
                results.some(valid => !valid);

        }

        fields.forEach(input => {

            // Kontrola po opuštění pole
            input.addEventListener("blur", () => {

                validateField(input);
                updateSubmitState();

            });

            // Aktualizace tlačítka a již zobrazené chyby
            input.addEventListener("input", () => {

                if (input.getAttribute("aria-invalid") === "true") {
                    validateField(input);
                }

                updateSubmitState();

            });

        });

        let isSending = false;

        function resetContactFormAfterSuccess() {
            const success = contactModal.querySelector("#contactSuccess");

            if (!success || success.hidden || isSending) return;

            contactForm.reset();
            contactForm.hidden = false;
            success.hidden = true;

            fields.forEach(input => {

                input.setCustomValidity("");
                input.removeAttribute("aria-invalid");

                input.closest(".contact-field")
                    .classList.remove("has-error");

                const error =
                    document.getElementById(`${input.id}Error`);

                if (error) {
                    error.hidden = true;
                    error.textContent = "";
                }

            });

            updateSubmitState();

            contactForm.querySelector("[autofocus]")?.focus();
        }

        openContactButtons.forEach(button => {
            button.addEventListener("click", resetContactFormAfterSuccess);
        });

        contactForm.addEventListener("submit", async event => {

            event.preventDefault();

            if (isSending) return;

            const results = fields.map(validateField);
            const firstInvalid = results.indexOf(false);

            if (firstInvalid !== -1) {
                fields[firstInvalid].focus();
                return;
            }

            const tokenInput =
                contactForm.querySelector("#contactRecaptchaToken");

            const formError =
                contactForm.querySelector("#contactFormError");

            const success =
                contactModal.querySelector("#contactSuccess");

            const submitLabel =
                contactSubmit.querySelector(".contact-submit-label");

            if (!tokenInput || !formError || !success) {
                console.error("Missing contact form elements.");
                return;
            }

            const originalLabel = submitLabel?.textContent;

            isSending = true;

            formError.hidden = true;
            formError.textContent = "";

            contactSubmit.disabled = true;
            contactSubmit.classList.add("is-loading");
            contactForm.setAttribute("aria-busy", "true");

            if (submitLabel) {
                submitLabel.textContent = german ? "Wird gesendet …" : lang === "cs" ? "Odesílám…" : "Sending…";
            }

            try {

                tokenInput.value = await getContactRecaptchaToken("contact");

                const response = await fetch(contactForm.getAttribute("action") || "send-contact.php", {
                    method: "POST",
                    body: new FormData(contactForm),
                    headers: {
                        Accept: "application/json"
                    }
                });

                const result = await response.json();

                if (!response.ok || result.success !== true) {
                    throw new Error(
                        result.message ||
                        "Your message could not be sent. Please try again."
                    );
                }

                const successText = success.querySelector("p");

                if (successText) {
                    if (german) {
                        successText.textContent = result.confirmationSent
                            ? "Die Nachricht wurde gesendet. Eine Bestätigung folgt per E-Mail. Ich melde mich innerhalb von zwei Werktagen."
                            : "Die Nachricht wurde gesendet. Die Bestätigung konnte nicht per E-Mail verschickt werden. Ich melde mich innerhalb von zwei Werktagen.";
                    } else if (lang === "cs") {
                        successText.textContent = result.confirmationSent
                            ? "Zpráva byla odeslána. Potvrzení přijde e-mailem. Ozvu se do dvou pracovních dnů."
                            : "Zpráva byla odeslána. Potvrzení e-mailem se nepodařilo poslat. Ozvu se do dvou pracovních dnů.";
                    } else {
                        successText.textContent = result.confirmationSent
                            ? "Your message has been sent. You'll receive an email confirmation shortly. I'll get back to you as soon as I can."
                            : "Your message has been sent. The confirmation email could not be sent, but I'll get back to you as soon as I can.";
                    }
                }

                contactForm.hidden = true;
                success.hidden = false;

                success.setAttribute("tabindex", "-1");

                if (contactModal.open) {
                    success.focus();
                }

            } catch (error) {

                console.error("Contact form submission failed:", error);

                formError.textContent = german
                    ? "Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es erneut."
                    : error instanceof Error &&
                        (
                            error.message.startsWith("Verification") ||
                            error.message.startsWith("Please") ||
                            error.message.startsWith("Your message")
                        )
                        ? error.message
                        : "Your message could not be sent. Please try again.";

                formError.hidden = false;

            } finally {

                tokenInput.value = "";

                isSending = false;

                contactSubmit.classList.remove("is-loading");
                contactForm.removeAttribute("aria-busy");

                if (submitLabel) {
                    submitLabel.textContent = originalLabel;
                }

                updateSubmitState();

            }

        });

        updateSubmitState();

    }
}

// ===== Workflow carousel =====
(() => {
    // Společná obsluha swipu
    function enableSwipe(element, onSwipe, isEnabled = () => true) {
        let touchStart = null;
        let suppressClickUntil = 0;

        element.addEventListener('touchstart', event => {
            if (!isEnabled() || event.touches.length !== 1) {
                touchStart = null;
                return;
            }

            const touch = event.touches[0];

            touchStart = {
                id: touch.identifier,
                x: touch.clientX,
                y: touch.clientY
            };
        }, { passive: true });

        element.addEventListener('touchend', event => {
            if (!touchStart) return;

            const touch = [...event.changedTouches].find(
                item => item.identifier === touchStart.id
            );

            if (!touch) return;

            const dx = touch.clientX - touchStart.x;
            const dy = touch.clientY - touchStart.y;

            touchStart = null;

            if (
                !isEnabled() ||
                Math.abs(dx) < 50 ||
                Math.abs(dx) < Math.abs(dy) * 1.5
            ) {
                return;
            }

            // Zabránit kliknutí vyvolanému po swipu
            suppressClickUntil = Date.now() + 500;

            onSwipe(dx < 0 ? 1 : -1);
        }, { passive: true });

        element.addEventListener('touchcancel', () => {
            touchStart = null;
        }, { passive: true });

        element.addEventListener('click', event => {
            if (
                event.detail > 0 &&
                Date.now() < suppressClickUntil
            ) {
                event.preventDefault();
                event.stopImmediatePropagation();
            }
        }, { capture: true });
    }


    const workflowLabels = {
        cs: {
            preview: "Zvětšený náhled snímku",
            close: "Zavřít náhled",
            previous: "Předchozí snímek",
            next: "Další snímek",
            choose: "Vybrat snímek",
            slide: (number, count) => "Zobrazit snímek " + number + " z " + count,
        },
        de: {
            preview: "Vergrößerte Bildansicht",
            close: "Bildansicht schließen",
            previous: "Vorheriges Bild",
            next: "Nächstes Bild",
            choose: "Bild auswählen",
            slide: (number, count) => "Bild " + number + " von " + count + " anzeigen",
        },
        en: {
            preview: "Enlarged workflow screenshot",
            close: "Close preview",
            previous: "Previous screenshot",
            next: "Next screenshot",
            choose: "Choose screenshot",
            slide: (number, count) => "Show screenshot " + number + " of " + count,
        },
    };
    const labels = workflowLabels[document.documentElement.lang] ?? workflowLabels.en;

    function updateWorkflowArrows(previous, next, index, length) {
        const first = index === 0;
        const last = index === length - 1;
        const focused = document.activeElement;

        for (const [arrow, unavailable] of [[previous, first], [next, last]]) {
            if (!arrow) continue;
            arrow.setAttribute("aria-disabled", String(unavailable));
            arrow.tabIndex = unavailable ? -1 : 0;
        }

        if (first && !last && focused === previous) {
            next?.focus({ preventScroll: true });
        } else if (last && !first && focused === next) {
            previous?.focus({ preventScroll: true });
        }
    }

    function animateSlide(element, direction) {
        if (
            !element ||
            !direction ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        element.getAnimations().forEach(animation => animation.cancel());

        element.animate(
            [
                {
                    transform: `translateX(${direction * 48}px)`,
                    opacity: 0.4
                },
                {
                    transform: 'translateX(0)',
                    opacity: 1
                }
            ],
            {
                duration: 380,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
            }
        );
    }

    function initWorkflowCarousels() {
        const carousels = [
            ...document.querySelectorAll('[data-workflow-carousel]')
        ].filter(element => !element.dataset.workflowReady);

        if (!carousels.length) return;

        // Společný náhled mimo accordion
        let dialog = document.querySelector('[data-workflow-lightbox]');

        if (!dialog) {
            dialog = document.createElement('dialog');
            dialog.className = 'workflow-lightbox';
            dialog.dataset.workflowLightbox = '';

            dialog.setAttribute(
                'aria-label',
                labels.preview
            );

            dialog.innerHTML = `
                <div class="workflow-lightbox-header">
                    <button
                        class="contact-modal-close workflow-lightbox-close"
                        type="button"
                        aria-label="${labels.close}"
                        autofocus
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24"
                            fill="none" aria-hidden="true">
                            <path
                                d="M6 6L18 18M18 6L6 18"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                            />
                        </svg>
                    </button>
                </div>
                <div class="workflow-lightbox-view"><img alt=""></div>
                <p class="workflow-lightbox-caption"></p>
                <div class="workflow-lightbox-controls">
                    <button class="workflow-lightbox-arrow" data-preview-prev type="button" aria-label="${labels.previous}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 6 9 12 15 18" /></svg>
                    </button>
                    <div class="workflow-lightbox-dots" role="group" aria-label="${labels.choose}"></div>
                    <button class="workflow-lightbox-arrow" data-preview-next type="button" aria-label="${labels.next}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6" /></svg>
                    </button>
                </div>
            `;

            document.body.append(dialog);
        }

        const largeImage = dialog.querySelector('img');
        const largeCaption = dialog.querySelector(
            '.workflow-lightbox-caption'
        );
        const closeButton = dialog.querySelector(
            '.workflow-lightbox-close'
        );

        const previewPrevious = dialog.querySelector('[data-preview-prev]');
        const previewNext = dialog.querySelector('[data-preview-next]');
        const previewDotsContainer = dialog.querySelector('.workflow-lightbox-dots');
        const previewView = dialog.querySelector('.workflow-lightbox-view');
        let previewDots = [];

        previewPrevious.addEventListener('click', () => movePreview(-1));
        previewNext.addEventListener('click', () => movePreview(1));

        function buildPreviewDots() {
            previewDotsContainer.replaceChildren();
            previewDots = activePreview.slides.map((slide, i) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'workflow-dot';
                dot.setAttribute('aria-label', labels.slide(i + 1, activePreview.slides.length));
                dot.addEventListener('click', () => {
                    activePreview.show(i);
                    renderPreview(slide);
                });
                previewDotsContainer.append(dot);
                return dot;
            });
        }

        let opener = null;
        let savedOverflow = '';
        let activePreview = null;

        // Nastavení obrázku a popisku v náhledu
        function renderPreview(slide) {
            const button = slide.querySelector(
                '.workflow-image-button'
            );
            const img = button.querySelector('img');

            largeImage.src =
                img.dataset.full || img.currentSrc || img.src;

            largeImage.alt = img.alt;

            largeCaption.textContent =
                slide.querySelector('figcaption')?.textContent ||
                img.alt;

            opener = button;
            const currentIndex = activePreview.getIndex();
            updateWorkflowArrows(previewPrevious, previewNext, currentIndex, activePreview.slides.length);
            previewDots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === currentIndex)));
        }

        // Přepínání obrázků při otevřeném náhledu
        function movePreview(direction) {
            if (!dialog.open || !activePreview) return;

            const { slides, show, getIndex } = activePreview;

            const currentIndex = getIndex();
            const nextIndex = Math.max(
                0,
                Math.min(
                    slides.length - 1,
                    currentIndex + direction
                )
            );

            if (nextIndex === currentIndex) return;

            show(nextIndex);
            renderPreview(slides[nextIndex]);

            animateSlide(largeImage, direction);
        }

        closeButton.addEventListener('click', () => {
            dialog.close();
        });

        // Zavření kliknutím mimo dialog
        dialog.addEventListener('click', event => {
            if (event.target !== dialog) return;

            const rect = dialog.getBoundingClientRect();

            if (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            ) {
                dialog.close();
            }
        });

        // Escape a focus trap zajišťuje nativní dialog
        dialog.addEventListener('close', () => {
            document.body.style.overflow = savedOverflow;

            largeImage.removeAttribute('src');
            largeImage.alt = '';
            largeCaption.textContent = '';

            activePreview = null;

            opener?.focus({ preventScroll: true });
            opener = null;
        });

        // Klávesnice ve zvětšeném náhledu
        dialog.addEventListener('keydown', event => {
            if (
                event.key !== 'ArrowLeft' &&
                event.key !== 'ArrowRight'
            ) {
                return;
            }

            event.preventDefault();

            movePreview(event.key === 'ArrowRight' ? 1 : -1);
        });

        // Swipe ve zvětšeném náhledu
        enableSwipe(
            previewView,
            movePreview,
            () => dialog.open
        );

        carousels.forEach(carousel => {
            const slides = [
                ...carousel.querySelectorAll('.workflow-slide')
            ];

            if (!slides.length) return;

            carousel.dataset.workflowReady = 'true';

            const previous = carousel.querySelector(
                '[data-workflow-prev]'
            );
            const next = carousel.querySelector(
                '[data-workflow-next]'
            );
            const dotsContainer = carousel.querySelector(
                '.workflow-dots'
            );
            const stage = carousel.querySelector(
                '.workflow-stage'
            );

            let index = 0;
            const dots = [];

            function updateAccordion() {
                const tile = carousel.closest('.expansive-tile');
                const body = tile?.querySelector('.tile-body');

                if (
                    body &&
                    tile.classList.contains('expanded')
                ) {
                    body.style.maxHeight = `${body.scrollHeight}px`;
                }
            }

            function show(newIndex) {
                const previousIndex = index;
                index = Math.max(
                    0,
                    Math.min(slides.length - 1, newIndex)
                );

                slides.forEach((slide, i) => {
                    slide.hidden = i !== index;
                });

                dots.forEach((dot, i) => {
                    dot.setAttribute(
                        'aria-current',
                        String(i === index)
                    );
                });

                updateWorkflowArrows(previous, next, index, slides.length);

                requestAnimationFrame(updateAccordion);

                animateSlide(
                    slides[index].querySelector('.workflow-image-button img'),
                    Math.sign(index - previousIndex)
                );
            }

            slides.forEach((slide, i) => {
                // Tečky
                const dot = document.createElement('button');

                dot.type = 'button';
                dot.className = 'workflow-dot';

                dot.setAttribute(
                    'aria-label',
                    labels.slide(i + 1, slides.length)
                );

                dot.addEventListener('click', () => show(i));

                dotsContainer?.append(dot);
                dots.push(dot);

                // Otevření zvětšeného náhledu
                const button = slide.querySelector(
                    '.workflow-image-button'
                );
                const img = button.querySelector('img');

                button.addEventListener('click', () => {
                    activePreview = {
                        slides,
                        show,
                        getIndex: () => index
                    };

                    savedOverflow = document.body.style.overflow;

                    buildPreviewDots();
                    renderPreview(slide);

                    dialog.showModal();
                    document.body.style.overflow = 'hidden';
                });

                img.addEventListener('load', updateAccordion);
            });

            // Šipky carouselu
            previous?.addEventListener('click', () => {
                if (index > 0) show(index - 1);
            });

            next?.addEventListener('click', () => {
                if (index < slides.length - 1) show(index + 1);
            });

            // Klávesnice v carouselu
            carousel.addEventListener('keydown', event => {
                if (
                    event.key !== 'ArrowLeft' &&
                    event.key !== 'ArrowRight'
                ) {
                    return;
                }

                event.preventDefault();

                show(
                    index +
                    (event.key === 'ArrowRight' ? 1 : -1)
                );
            });

            // Swipe v carouselu pouze na mobilu
            if (stage) {
                enableSwipe(
                    stage,
                    direction => show(index + direction),
                    () => window.matchMedia(
                        '(max-width: 767px)'
                    ).matches
                );
            }

            // Přepočet výšky otevřeného accordione
            if ('ResizeObserver' in window) {
                const observer = new ResizeObserver(
                    updateAccordion
                );

                observer.observe(carousel);
            }

            show(0);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            initWorkflowCarousels,
            { once: true }
        );
    } else {
        initWorkflowCarousels();
    }
})();

// ===== Analytics consent =====

(() => {
    const measurementId = "G-PGDEDY1E3Z";
    const storageKey = "winter-ux-analytics-consent";
    const consentLifetime = 180 * 24 * 60 * 60 * 1000;

    const banner = document.getElementById("cookieBanner");
    const acceptButton = document.getElementById("acceptAnalytics");
    const rejectButton = document.getElementById("rejectAnalytics");
    const settingsButton = document.getElementById("openCookieSettings");

    if (!banner || !acceptButton || !rejectButton || !settingsButton) {
        return;
    }

    let analyticsStarted = false;
    let openedFromSettings = false;

    window.dataLayer = window.dataLayer || [];

    window.gtag = function () {
        window.dataLayer.push(arguments);
    };

    gtag("consent", "default", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
    });

    function readConsent() {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey));

            if (
                saved &&
                ["granted", "denied"].includes(saved.choice) &&
                saved.expires > Date.now()
            ) {
                return saved.choice;
            }
        } catch {
            // Bez dostupného úložiště se znovu zeptáme.
        }

        return null;
    }

    function saveConsent(choice) {
        try {
            localStorage.setItem(storageKey, JSON.stringify({
                choice,
                expires: Date.now() + consentLifetime
            }));
        } catch {
            // Volba platí alespoň pro aktuální návštěvu.
        }
    }

    function startAnalytics() {
        if (analyticsStarted) return;

        analyticsStarted = true;
        window[`ga-disable-${measurementId}`] = false;

        gtag("consent", "update", {
            analytics_storage: "granted"
        });

        gtag("js", new Date());

        gtag("config", measurementId, {
            cookie_domain: window.location.hostname,
            allow_google_signals: false,
            allow_ad_personalization_signals: false
        });

        const script = document.createElement("script");
        script.async = true;
        script.src =
            `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;

        document.head.append(script);
    }

    function removeAnalyticsCookies() {
        const domains = [
            "",
            window.location.hostname,
            ".winter-ux.eu"
        ];

        document.cookie.split(";").forEach(cookie => {
            const name = cookie.split("=")[0].trim();

            if (name !== "_ga" && !name.startsWith("_ga_")) return;

            domains.forEach(domain => {
                document.cookie =
                    `${name}=; Max-Age=0; Path=/` +
                    (domain ? `; Domain=${domain}` : "");
            });
        });
    }

    function closeBanner() {
        banner.hidden = true;

        if (openedFromSettings) {
            settingsButton.focus();
        }

        openedFromSettings = false;
    }

    acceptButton.addEventListener("click", () => {
        saveConsent("granted");
        startAnalytics();
        closeBanner();
    });

    rejectButton.addEventListener("click", () => {
        saveConsent("denied");

        window[`ga-disable-${measurementId}`] = true;

        gtag("consent", "update", {
            analytics_storage: "denied"
        });

        removeAnalyticsCookies();
        closeBanner();

        // Po odvolání souhlasu načteme stránku bez Analytics.
        if (analyticsStarted) {
            window.location.reload();
        }
    });

    settingsButton.addEventListener("click", () => {
        openedFromSettings = true;
        banner.hidden = false;
        rejectButton.focus();
    });

    const consent = readConsent();

    if (consent === "granted") {
        startAnalytics();
    } else {
        removeAnalyticsCookies();
        banner.hidden = consent === "denied";
    }
})();

(() => {
    const button = document.querySelector("[data-web-process-toggle]");
    if (!button) return;

    const list = document.getElementById(button.getAttribute("aria-controls"));
    if (!list) return;

    const steps = Array.from(list.querySelectorAll(":scope > li > details"));
    if (!steps.length) return;

    const allOpen = () => steps.every(step => step.open);

    function updateButtonLabel() {
        const english = document.documentElement.lang === "en";
        const german = document.documentElement.lang === "de";
        const openLabel = german ? "Alle Schritte öffnen" : english ? "Open all steps" : "Otevřít všechny kroky";
        const closeLabel = german ? "Alle Schritte schließen" : english ? "Close all steps" : "Zavřít všechny kroky";
        button.textContent = allOpen() ? closeLabel : openLabel;
    }

    button.addEventListener("click", () => {
        const open = !allOpen();
        steps.forEach(step => {
            step.open = open;
        });
        updateButtonLabel();
    });

    steps.forEach(step => {
        step.addEventListener("toggle", updateButtonLabel);
    });

    updateButtonLabel();
    button.parentElement.hidden = false;
})();

// ===== Web inquiry =====
(() => {
    const dialog = document.getElementById("webInquiry");
    if (!dialog) return;

    const english = document.documentElement.lang === "en";
    const copy = (cs, en, de) => document.documentElement.lang === "de" ? de : english ? en : cs;

    const form = dialog.querySelector(".web-inquiry-form");
    const status = dialog.querySelector(".web-inquiry-status");
    const success = dialog.querySelector("[data-web-inquiry-success]");
    const submitButton = form.querySelector('button[type="submit"]');
    const submitLabel = submitButton.querySelector(".contact-submit-label");
    const name = document.getElementById("webInquiryName");
    const goal = document.getElementById("webInquiryGoal");
    const email = document.getElementById("webInquiryEmail");
    const projectGroup = document.getElementById("webInquiryType");
    const website = document.getElementById("webInquiryUrl");
    const other = document.getElementById("webInquiryOtherDetails");
    const otherChoice = document.getElementById("webInquiryOther");
    let opener;
    let previousOverflow;
    let switchToContact = false;
    let isSending = false;

    function setFieldVisible(field, visible) {
        field.closest(".web-inquiry-followup").hidden = !visible;
        field.disabled = !visible;
        field.required = visible;
        if (!visible) showFieldError(field);
    }

    function updateFollowups() {
        const projectType = form.querySelector('input[name="project_type"]:checked');
        setFieldVisible(website, projectType?.value === "redesign");
        setFieldVisible(other, otherChoice.checked);
        updateSubmitState();
    }

    function clearStatus() {
        status.textContent = "";
    }

    const requiredFields = new Map([
        [name, copy("Chybí jméno nebo název firmy.", "Enter a name or company name.", "Bitte geben Sie Ihren Namen oder den Unternehmensnamen ein.")],
        [goal, copy("Chybí popis toho, co má web splnit.", "Describe what the website needs to achieve.", "Bitte beschreiben Sie, was die Website leisten soll.")],
        [website, copy("Zadejte adresu stávajícího webu.", "Enter your current website address.", "Bitte geben Sie die Adresse Ihrer bestehenden Website ein.")],
        [other, copy("Upřesněte požadované funkce.", "Describe what other features you need.", "Bitte beschreiben Sie die gewünschten weiteren Funktionen.")],
        [email, copy("Chybí e-mail pro odpověď.", "Enter an email address for replies.", "Bitte geben Sie eine E-Mail-Adresse für die Antwort ein.")]
    ]);

    function showFieldError(control, message = "") {
        const error = document.getElementById(`${control.id}Error`);
        control.setAttribute("aria-invalid", String(Boolean(message)));
        control.closest(".contact-field")?.classList.toggle("has-error", Boolean(message));
        error.textContent = message;
        error.hidden = !message;
    }

    function validateRequiredField(field, missingMessage) {
        if (field.disabled) return;

        if (!field.value.trim()) {
            showFieldError(field, missingMessage);
        } else if (field === email && !field.validity.valid) {
            showFieldError(field, copy("Je potřeba zadat platnou e-mailovou adresu.", "Enter a valid email address.", "Bitte geben Sie eine gültige E-Mail-Adresse ein."));
        } else {
            showFieldError(field, field.validity.tooLong ? copy("Text je příliš dlouhý.", "This text is too long.", "Dieser Text ist zu lang.") : "");
        }
    }

    requiredFields.forEach((missingMessage, field) => {
        field.addEventListener("blur", () => validateRequiredField(field, missingMessage));
        field.addEventListener("input", () => {
            if (field.getAttribute("aria-invalid") === "true") validateRequiredField(field, missingMessage);
        });
    });

    projectGroup.addEventListener("focusout", event => {
        if (!projectGroup.contains(event.relatedTarget) && !projectGroup.querySelector("input:checked")) {
            showFieldError(projectGroup, copy("Chybí výběr typu projektu.", "Choose a project type.", "Bitte wählen Sie eine Projektart aus."));
        }
    });

    projectGroup.addEventListener("change", event => {
        if (event.target.name === "project_type") showFieldError(projectGroup);
    });

    function openInquiry(trigger) {
        if (dialog.open) return;

        opener = trigger;
        previousOverflow = document.documentElement.style.overflow;
        clearStatus();
        form.hidden = false;
        success.hidden = true;
        updateFollowups();
        dialog.showModal();
        document.documentElement.style.overflow = "hidden";
    }

    const inquiryButtons = document.querySelectorAll("[data-web-inquiry-open]");
    inquiryButtons.forEach(button => {
        button.addEventListener("click", () => openInquiry(button));
    });

    contactModal?.querySelector("[data-contact-web-inquiry]")?.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !contactModal.open) return;

        event.preventDefault();
        const trigger = activeContactButton ?? inquiryButtons[0];
        contactModal.addEventListener("close", () => openInquiry(trigger), { once: true });
        contactModal.close();
    });

    const query = new URLSearchParams(window.location.search);
    if (english ? query.get("inquiry") === "website" : query.get("poptavka") === "web") {
        openInquiry(inquiryButtons[0]);
    }

    dialog.querySelectorAll("[data-web-inquiry-close]").forEach(button => {
        button.addEventListener("click", () => dialog.close());
    });

    dialog.querySelectorAll("[data-web-inquiry-help]").forEach(button => {
        const original = document.getElementById(`web-help-${button.dataset.webInquiryHelp}`);
        const explanation = original.cloneNode(true);
        explanation.id = button.getAttribute("popovertarget");
        dialog.append(explanation);
    });

    const guide = dialog.querySelector("[data-web-inquiry-guide]");
    guide.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        dialog.addEventListener("close", () => {
            history.replaceState(history.state, "", guide.href);
            const heading = document.querySelector("main h1");
            heading?.setAttribute("tabindex", "-1");
            heading?.focus({ preventScroll: true });
            window.scrollTo(0, 0);
        }, { once: true });
        dialog.close();
    });

    dialog.querySelector("[data-web-inquiry-contact]").addEventListener("click", () => {
        switchToContact = true;
        dialog.close();
    });

    dialog.addEventListener("close", () => {
        document.documentElement.style.overflow = previousOverflow;
        opener?.focus();

        if (switchToContact) {
            switchToContact = false;
            openContactButtons[0]?.click();
            if (contactModal?.open) activeContactButton = opener;
        }
    });

    form.addEventListener("change", updateFollowups);
    function updateSubmitState() {
        const missingValue = [...requiredFields.keys()].some(field => !field.disabled && !field.value.trim());
        submitButton.disabled = isSending || !form.matches(":valid") || missingValue;
    }

    form.addEventListener("input", () => {
        clearStatus();
        updateSubmitState();
    });
    form.addEventListener("submit", async event => {
        event.preventDefault();
        updateSubmitState();
        if (submitButton.disabled) return;

        isSending = true;
        updateSubmitState();
        submitButton.classList.add("is-loading");
        form.setAttribute("aria-busy", "true");
        submitLabel.textContent = copy("Odesílám…", "Sending…", "Wird gesendet …");
        clearStatus();

        try {
            const payload = new FormData(form);
            try {
                payload.set("recaptcha_token", await getContactRecaptchaToken("web_inquiry"));
            } catch {
                status.textContent = copy("Ověření proti spamu se nepodařilo načíst. Obnovte stránku a zkuste to znovu.", "Spam verification couldn’t load. Reload the page and try again.", "Der Spamschutz konnte nicht geladen werden. Laden Sie die Seite neu und versuchen Sie es erneut.");
                return;
            }

            const response = await fetch(form.action, {
                method: "POST",
                headers: { Accept: "application/json" },
                body: payload
            });
            const result = await response.json();

            if (!response.ok || result.success !== true) {
                status.textContent = result.message || copy("Poptávku se nepodařilo odeslat. Zkuste to prosím znovu.", "Your enquiry couldn’t be sent. Please try again.", "Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut.");
                return;
            }

            form.reset();
            requiredFields.forEach((_, field) => showFieldError(field));
            showFieldError(projectGroup);
            updateFollowups();
            success.querySelector("p").textContent = result.confirmationSent
                ? copy("Poptávka byla odeslána. Přehled odpovědí přijde e-mailem. Ozvu se do dvou pracovních dnů.", "Your enquiry was sent. You’ll receive a copy of your answers by email. I’ll get back to you within two working days.", "Die Anfrage wurde gesendet. Eine Kopie Ihrer Antworten folgt per E-Mail. Ich melde mich innerhalb von zwei Werktagen.")
                : copy("Poptávka byla odeslána. Potvrzovací e-mail se nepodařilo poslat. Ozvu se do dvou pracovních dnů.", "Your enquiry was sent. The confirmation email couldn’t be sent. I’ll get back to you within two working days.", "Die Anfrage wurde gesendet. Die Bestätigung konnte nicht per E-Mail verschickt werden. Ich melde mich innerhalb von zwei Werktagen.");
            form.hidden = true;
            success.hidden = false;
            success.focus();
        } catch {
            status.textContent = copy("Odeslání se nepodařilo ověřit. Pokud nepřijde potvrzení, ozvěte se přes kontaktní formulář.", "I couldn’t confirm delivery. If you don’t receive a confirmation, please get in touch through the contact form.", "Die Zustellung konnte nicht bestätigt werden. Falls Sie keine Bestätigung erhalten, nutzen Sie bitte das Kontaktformular.");
        } finally {
            isSending = false;
            submitButton.classList.remove("is-loading");
            form.removeAttribute("aria-busy");
            submitLabel.textContent = copy("Odeslat poptávku", "Send enquiry", "Anfrage senden");
            updateSubmitState();
        }
    });
})();

// ===== Required-fields hint =====
document.querySelectorAll(".contact-submit-control").forEach(control => {
    const trigger = control.querySelector(".contact-submit-hint-trigger");
    const hint = control.querySelector(".contact-submit-hint");

    function closeHint() {
        trigger.setAttribute("aria-expanded", "false");
    }

    trigger.addEventListener("click", () => {
        const open = trigger.getAttribute("aria-expanded") !== "true";
        control.classList.remove("is-hint-dismissed");
        trigger.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", event => {
        if (!control.contains(event.target)) closeHint();
    });

    control.addEventListener("pointerleave", () => {
        control.classList.remove("is-hint-dismissed");
    });

    control.addEventListener("focusout", () => {
        control.classList.remove("is-hint-dismissed");
        closeHint();
    });

    const dialog = control.closest("dialog");
    dialog.addEventListener("keydown", event => {
        if (event.key !== "Escape" || getComputedStyle(hint).visibility !== "visible") return;

        event.preventDefault();
        closeHint();
        control.classList.add("is-hint-dismissed");
    });

    dialog.addEventListener("close", closeHint);
});

// ===== Landing page entrance =====
(function initLandingMotion() {
    const hero = document.querySelector(".landing-hero");
    if (!hero) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionPreference.matches) return;

    const main = hero.parentElement;
    const contact = animateNavbarContact ? document.querySelector(".landing-nav .navbar-email") : null;
    const groups = [
        [".landing-services", "h2", ".landing-service"],
        [".landing-about", "h2", ".prose > p, :scope > a"],
        [".landing-projects", ".landing-projects-header", ".landing-project-card"],
        [".landing-testimonials", "h2", ".landing-testimonial"],
        [".landing-process", "h2", ".landing-process-step"],
        [".landing-contact", null, ".landing-contact-panel"],
    ];

    const targets = new Map();
    const headings = new Set();
    const heroPause = 800;
    const heroRevealDuration = 260;
    const itemDuration = 300;
    const itemStagger = 110;
    let observer;
    let heroTimer;
    let contactTimer;
    let contactDeadline = 0;

    contact?.classList.add("landing-nav-contact-intro", "landing-reveal-pending");
    contact?.addEventListener("focusin", revealContact, { once: true });

    function revealContact() {
        window.clearTimeout(contactTimer);
        contact?.classList.replace("landing-reveal-pending", "landing-reveal-item");
    }

    function waitForContact(delay) {
        if (!contact?.classList.contains("landing-reveal-pending")) return;

        const now = performance.now();
        contactDeadline = Math.max(contactDeadline, now + delay);
        window.clearTimeout(contactTimer);
        contactTimer = window.setTimeout(revealContact, Math.ceil(contactDeadline - now));
    }

    function startSectionReveal(delay = heroRevealDuration) {
        if (motionPreference.matches) return;

        if (observer) {
            for (const item of targets.keys()) {
                if (item.classList.contains("landing-reveal-pending")) observer.observe(item);
            }
        }
        waitForContact(delay);
    }

    if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(entries => {
            const visible = entries.filter(({ target, isIntersecting, intersectionRatio }) =>
                isIntersecting && intersectionRatio >= 0.08 &&
                target.classList.contains("landing-reveal-pending")
            ).sort((a, b) => targets.get(a.target).order - targets.get(b.target).order);

            const groupCounts = new Map();
            for (const { target } of visible) {
                const { section, heading } = targets.get(target);
                const index = groupCounts.get(section) ?? 0;
                const delay = index * itemStagger;
                groupCounts.set(section, index + 1);

                observer.unobserve(target);
                heading?.classList.replace("landing-reveal-pending", "landing-reveal-item");
                target.style.setProperty("--landing-reveal-delay", `${delay}ms`);
                target.style.setProperty("--landing-reveal-duration", `${itemDuration}ms`);
                target.classList.replace("landing-reveal-pending", "landing-reveal-card");
                waitForContact(delay + itemDuration);
            }
        }, { threshold: 0.08 });

        for (const [selector, headingSelector, itemSelector] of groups) {
            const section = main.querySelector(selector);
            const items = section?.querySelectorAll(itemSelector);
            if (!items?.length) continue;

            const heading = headingSelector ? section.querySelector(headingSelector) : null;
            if (heading) {
                headings.add(heading);
                heading.classList.add("landing-reveal-pending");
                heading.addEventListener("focusin", () => heading.classList.remove("landing-reveal-pending"));
            }

            for (const item of items) {
                targets.set(item, { section, heading, order: targets.size });
                item.classList.add("landing-reveal-pending");
                item.addEventListener("focusin", () => {
                    observer.unobserve(item);
                    heading?.classList.remove("landing-reveal-pending");
                    item.classList.remove("landing-reveal-pending", "landing-reveal-card");
                });
            }
        }
    }

    function skipIntro() {
        window.clearTimeout(heroTimer);
        hero.classList.remove("landing-hero-intro");
        hero.removeEventListener("focusin", skipIntro);
        startSectionReveal();
    }

    motionPreference.addEventListener("change", event => {
        if (!event.matches) return;

        skipIntro();
        observer?.disconnect();
        for (const heading of headings) heading.classList.remove("landing-reveal-pending", "landing-reveal-item");
        for (const item of targets.keys()) item.classList.remove("landing-reveal-pending", "landing-reveal-card");
        revealContact();
    });

    const anchor = document.getElementById(window.location.hash.slice(1));
    const bounds = hero.getBoundingClientRect();
    if (anchor?.closest("section") && !hero.contains(anchor) ||
        bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
        startSectionReveal();
        return;
    }

    hero.style.setProperty("--landing-hero-reveal-delay", `${heroPause}ms`);
    hero.classList.add("landing-hero-intro");
    hero.addEventListener("focusin", skipIntro);
    heroTimer = window.setTimeout(startSectionReveal, heroPause);
})();

// ===== Subpage entrances =====
(function initSubpageMotion() {
    const main = document.querySelector("main");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!main || reduced.matches || !("IntersectionObserver" in window)) return;

    const groups = [
        [":scope > .expansive-tile", "", ":scope > .hero"],
        [':scope > .hero[aria-labelledby="about-title"] .about-intro > *', '#about-title'],
        [":scope > .web-services-intro", "", ":scope > .web-services-intro"],
        [".web-services-process > .web-services-price-card", "#web-process-title"],
        [".web-services-process-list > li", ".web-services-process > div:has(> h3), .web-services-process-actions"],
        [".landing-projects.web-services-narrow .landing-project-card", ".landing-projects-header"],
        [".web-services-faq-overview .web-services-faq-grid > *", "#web-faq-title"],
        [".landing-contact.web-services-narrow .landing-contact-panel"],
    ];
    const targets = new Map();
    const headings = new Set();

    function reveal(element, delay = 0) {
        if (!element.classList.contains("subpage-reveal-pending")) return;
        element.style.setProperty("--subpage-reveal-delay", `${delay}ms`);
        element.classList.replace("subpage-reveal-pending", "subpage-reveal-visible");
    }

    const observer = new IntersectionObserver(entries => {
        const counts = new Map();
        const visible = entries.filter(entry => entry.isIntersecting && entry.intersectionRatio > 0)
            .sort((a, b) => targets.get(a.target).order - targets.get(b.target).order);
        for (const { target } of visible) {
            observer.unobserve(target);
            if (!target.classList.contains("subpage-reveal-pending")) continue;
            const { items, labels } = targets.get(target);
            const index = counts.get(items) ?? 0;
            counts.set(items, index + 1);
            labels.forEach(label => reveal(label));
            const portraitDelay = target.matches(".about-intro-photo") ? 380 : 0;
            const stagger = target.closest(".about-intro") ? 0 : index * 180;
            reveal(target, stagger + portraitDelay);
        }
    }, { threshold: [0, 0.01] });

    function prepare(element, labels = []) {
        element.classList.add("subpage-reveal-pending");
        element.addEventListener("focusin", () => {
            observer.unobserve(element);
            labels.forEach(label => label.classList.remove("subpage-reveal-pending"));
            element.classList.remove("subpage-reveal-pending", "subpage-reveal-visible");
        }, { once: true });
    }

    for (const [selector, labelSelector, slideSelector] of groups) {
        const items = [...main.querySelectorAll(selector)];
        if (!items.length) continue;
        const slide = slideSelector ? main.querySelector(slideSelector) : null;
        if (slide && !items.includes(slide)) items.unshift(slide);
        slide?.style.setProperty("--subpage-reveal-x", "-0.75rem");

        const labels = labelSelector ? [...main.querySelectorAll(labelSelector)] : [];
        for (const label of labels) {
            headings.add(label);
            prepare(label);
        }
        for (const item of items) {
            targets.set(item, { items, labels, order: targets.size });
            if (item.matches(".web-services-price-card, .landing-project-card, .landing-contact-panel, .web-services-process-list > li")) {
                item.style.setProperty("--subpage-reveal-scale", "0.94");
            } else if (item.closest(".web-services-faq-grid")) {
                item.style.setProperty("--subpage-reveal-x", "-0.75rem");
            }
            prepare(item, labels);
            observer.observe(item);
        }
    }

    if (!targets.size) {
        observer.disconnect();
        return;
    }
    reduced.addEventListener("change", event => {
        if (!event.matches) return;
        observer.disconnect();
        for (const element of [...targets.keys(), ...headings]) {
            element.classList.remove("subpage-reveal-pending", "subpage-reveal-visible");
        }
    });
})();
