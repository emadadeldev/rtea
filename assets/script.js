const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".tab-content");

function activateTab(tabName) {
    tabs.forEach(tab => {
        const active = tab.dataset.tab === tabName;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    panels.forEach(panel => panel.classList.toggle("active", panel.id === tabName));
}

tabs.forEach(tab => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
});

document.querySelectorAll("[data-tab-target]").forEach(button => {
    button.addEventListener("click", () => {
        activateTab(button.dataset.tabTarget);
        document.querySelector(".download-clean, .download-dock, .download-card")
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
});

activateTab("pc");

const slides = [...document.querySelectorAll(".bg-slide")];
if (slides.length > 1) {
    let slideIndex = 0;
    setInterval(() => {
        slides[slideIndex].classList.remove("active");
        slideIndex = (slideIndex + 1) % slides.length;
        slides[slideIndex].classList.add("active");
    }, 6500);
}

const downloadCount = document.getElementById("downloadCount");
if (downloadCount) {
    fetch("https://rtea.emadadel4-a0a.workers.dev/?count")
        .then(response => {
            if (!response.ok) throw new Error("Request failed");
            return response.text();
        })
        .then(count => {
            const parsed = Number(count.trim());
            downloadCount.textContent = Number.isFinite(parsed)
                ? parsed.toLocaleString("en-US")
                : "—";
        })
        .catch(() => {
            downloadCount.textContent = "—";
        });
}

const copyChecksum = document.getElementById("copyChecksum");
copyChecksum?.addEventListener("click", async () => {
    const checksum =
        copyChecksum.dataset.hash?.trim() ||
        document.getElementById("checksum")?.textContent.trim();
    if (!checksum) return;
    const originalLabel = copyChecksum.textContent;
    try {
        await navigator.clipboard.writeText(checksum);
        copyChecksum.textContent = "تم النسخ";
        setTimeout(() => { copyChecksum.textContent = originalLabel; }, 1600);
    } catch {
        copyChecksum.textContent = "فشل النسخ";
        setTimeout(() => { copyChecksum.textContent = originalLabel; }, 1600);
    }
});

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const closeLightbox = document.getElementById("closeLightbox");
const dmcaModal = document.getElementById("dmcaModal");
const dmcaLink = document.getElementById("dmcaLink");
const closeDmca = document.getElementById("closeDmca");
let lastFocusedBeforeModal = null;

document.querySelectorAll(".gallery-item").forEach(button => {
    button.addEventListener("click", () => {
        const image = button.querySelector("img");
        if (!lightbox || !lightboxImage || !image) return;
        lastFocusedBeforeModal = button;
        lightboxImage.src = image.currentSrc || image.src;
        lightboxImage.alt = image.alt;
        lightbox.classList.add("open");
        document.body.style.overflow = "hidden";
        closeLightbox?.focus();
    });
});

function closeLightboxModal() {
    lightbox?.classList.remove("open");
    if (!dmcaModal?.classList.contains("open")) {
        document.body.style.overflow = "";
        lastFocusedBeforeModal?.focus();
        lastFocusedBeforeModal = null;
    }
}
closeLightbox?.addEventListener("click", closeLightboxModal);
lightbox?.addEventListener("click", event => {
    if (event.target === lightbox) closeLightboxModal();
});

function openDmca() {
    if (!dmcaModal) return;
    dmcaModal.classList.add("open");
    document.body.style.overflow = "hidden";
    closeDmca?.focus();
}
function closeDmcaModal() {
    dmcaModal?.classList.remove("open");
    if (!lightbox?.classList.contains("open")) document.body.style.overflow = "";
    dmcaLink?.focus();
}
dmcaLink?.addEventListener("click", openDmca);
closeDmca?.addEventListener("click", closeDmcaModal);
dmcaModal?.addEventListener("click", event => {
    if (event.target === dmcaModal) closeDmcaModal();
});

const comments = [
    "لعبة ضخمة وتعريبها استغرق منكم الوقت الكثير نشكركم على جهودكم الجبارة في هذا التعريب الاحترافي.",
    "الصراحة أشكركم على التعريب، أعطى طعمًا أكثر للعبة ومتعة أكبر بكثير.",
    "نشكركم على مجهودكم الجبار لإرضاء مجتمع وعشاق اللعبة. إنجاز يذكر فيشكر.",
    "الترجمة أغلبها ممتازة وسلسة وما حسيت بوجود شيء يؤثر على تجربة اللعب.",
    "تعريب جميل متعوب عليه والله أفضل معربين.",
    "التعريب خلاني أرجع أكمل اللعبة وأفهمها أكثر، بوركت جهودكم.",
    "ترجمة جميلة والمفردات مختارة بعناية والخط رائع، يستحقها اللاعب العربي.",
    "نمبر وان.",
    "التعريب هذا مو أي تعريب، هذا أحد أكبر مشروعات التعريب في الساحة.",
    "التعريب هذا لا تصفه أي كلمة، هو من أعظم التعريبات التي رأتها عيني.",
    "من أفضل التعريبات التي جربتها وغيرت تجربتي في اللعبة تمامًا.",
    "عمل متقن يعكس شغفكم وحبكم لمجتمع الألعاب العربي.",
    "شغل تاريخي وجميل، تسلمون يا حبايب.",
    "وقفنا عاجزين عن إيجاد الكلمات التي توفيكم حقكم نظير ما قدمتموه للاعب العربي."
];

const commentText = document.getElementById("commentText");
const counterElem = document.getElementById("commentCounter");
const dotsContainer = document.getElementById("dotsContainer");
const commentsSection = document.querySelector(".reviews-section");
let commentIndex = 0;
let autoPlay = null;
let commentFadeTimer = null;

function goToComment(index) {
    if (!commentText) return;
    commentIndex = (index + comments.length) % comments.length;
    clearTimeout(commentFadeTimer);
    commentText.style.opacity = "0";
    commentFadeTimer = setTimeout(() => {
        commentText.textContent = comments[commentIndex];
        commentText.style.opacity = "1";
    }, 180);
    if (counterElem) {
        counterElem.textContent = `${String(commentIndex + 1).padStart(2, "0")} / ${String(comments.length).padStart(2, "0")}`;
    }
    dotsContainer?.querySelectorAll(".dot").forEach((dot, dotIndex) => {
        dot.classList.toggle("active", dotIndex === commentIndex);
    });
}

function stopAutoPlay() {
    if (autoPlay) {
        clearInterval(autoPlay);
        autoPlay = null;
    }
}
function startAutoPlay() {
    stopAutoPlay();
    autoPlay = setInterval(() => goToComment(commentIndex + 1), 8500);
}

if (commentText && dotsContainer) {
    comments.forEach((_, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `dot${index === 0 ? " active" : ""}`;
        dot.setAttribute("aria-label", `رأي ${index + 1}`);
        dot.addEventListener("click", () => {
            stopAutoPlay();
            goToComment(index);
            startAutoPlay();
        });
        dotsContainer.appendChild(dot);
    });
    commentsSection?.addEventListener("mouseenter", stopAutoPlay);
    commentsSection?.addEventListener("mouseleave", startAutoPlay);
    commentsSection?.addEventListener("touchstart", stopAutoPlay, { passive: true });
    commentsSection?.addEventListener("touchend", startAutoPlay);
    goToComment(0);
    startAutoPlay();
}

document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (lightbox?.classList.contains("open")) closeLightboxModal();
    if (dmcaModal?.classList.contains("open")) closeDmcaModal();
});
