/* Projects Data */
const PROJECTS_DATA_URL = "./js/data/projects.json";

/* Pagination Settings */
const PROJECTS_PER_PAGE = 6;
let currentProjectPage = 1;

/* Fetch Projects */
async function fetchProjects() {
    const response = await fetch(PROJECTS_DATA_URL);
    if (!response.ok) {
        throw new Error(
            `Failed to load projects: ${response.status}`
        );
    }
    const projects = await response.json();

    /* Sort Projects — Newest to Oldest */
    return projects.sort((a, b) => {
        const dateA = new Date(
            a.completedDate || `${a.year}-01-01`
        ).getTime();
        const dateB = new Date(
            b.completedDate || `${b.year}-01-01`
        ).getTime();
        return dateB - dateA;
    });
}

/* Render Featured Projects */
function renderFeaturedProjects(projects) {
    const container = document.querySelector(
        "#featured-projects-grid"
    );

    if (!container) return;

    /* Select the 3 most recent projects */
    const featuredProjects = projects.slice(0, 3);

    const cardClasses = [
        "project-card-large",
        "project-card-small",
        "project-card-medium"
    ];

    container.replaceChildren();
    featuredProjects.forEach((project, index) => {
        const projectUrl = `project.html?id=${encodeURIComponent(project.id)}`;
        const card = document.createElement("article");
        card.className = `project-card ${cardClasses[index]}`;
        card.innerHTML = `
            <a class="project-image">
                <img>
            </a>
            <div class="project-info">
                <div>
                    <span class="project-meta"></span>
                    <h3 class="project-title"></h3>
                    <p></p>
                </div>
                <a class="project-arrow">→</a>
            </div>
        `;
        const imageLink = card.querySelector(".project-image");
        const image = card.querySelector("img");
        const arrow = card.querySelector(".project-arrow");
        imageLink.href = projectUrl;
        image.src = project.thumbnail;
        image.alt = project.title;
        card.querySelector(".project-meta").textContent =
            `${project.category} / ${project.year}`;
        card.querySelector(".project-title").textContent =
            project.title;
        card.querySelector(".project-info p").textContent =
            project.description;
        arrow.href = projectUrl;
        arrow.setAttribute(
            "aria-label",
            `View ${project.title} project`
        );
        container.appendChild(card);
    });
    console.log(
        `Featured projects rendered: ${featuredProjects.length}`
    );
}

/* Render All Projects */
function renderAllProjects(projects, page = 1) {
    const container = document.querySelector("#all-projects-grid");
    if (!container) return;
    const totalPages = Math.max(
        1,
        Math.ceil(projects.length / PROJECTS_PER_PAGE)
    );

    currentProjectPage = Math.min(
        Math.max(page, 1),
        totalPages
    );

    const startIndex =
        (currentProjectPage - 1) * PROJECTS_PER_PAGE;

    const endIndex =
        startIndex + PROJECTS_PER_PAGE;

    const visibleProjects = projects.slice(
        startIndex,
        endIndex
    );

    container.replaceChildren();
    visibleProjects.forEach((project, index) => {
        const globalIndex = startIndex + index;
        const projectUrl =
            `project.html?id=${encodeURIComponent(project.id)}`;
        const article = document.createElement("article");
        article.className = "project-showcase-item";

        if (index % 2 !== 0) {
            article.classList.add("project-showcase-reverse");
        }

        article.innerHTML = `
            <div class="project-showcase-image">
                <a>
                    <img>
                </a>
            </div>
            <div class="project-showcase-content">
                <div class="project-showcase-meta">
                    <span></span>
                    <span>—</span>
                    <span></span>
                </div>
                <h2></h2>
                <p></p>
                <a class="project-showcase-link">
                    View Project →
                </a>
            </div>
        `;

        const imageLink = article.querySelector(
            ".project-showcase-image a"
        );
        const image = article.querySelector("img");
        const meta = article.querySelectorAll(
            ".project-showcase-meta span"
        );

        imageLink.href = projectUrl;
        image.src = project.thumbnail;
        image.alt = project.title;
        image.loading = "lazy";

        meta[0].textContent =
            `[${String(globalIndex + 1).padStart(2, "0")}]`;
        meta[2].textContent =
            `${project.category} / ${project.year}`;
        article.querySelector("h2").textContent =
            project.title;
        article.querySelector("p").textContent =
            project.description;
        article.querySelector(
            ".project-showcase-link"
        ).href = projectUrl;
        container.appendChild(article);
    });

    renderProjectsPagination(projects);
    console.log(
        `Projects page ${currentProjectPage}: ${visibleProjects.length} projects rendered`
    );
}

/* Render Projects Pagination */
function renderProjectsPagination(projects) {
    const pagination = document.querySelector(
        "#projects-pagination"
    );
    const info = document.querySelector(
        "#projects-pagination-info"
    );

    if (!pagination || !info) return;
    const totalPages = Math.ceil(
        projects.length / PROJECTS_PER_PAGE
    );

    pagination.replaceChildren();

    /* Change Page */
    function changePage(page) {
        renderAllProjects(projects, page);
        document.querySelector(
            "#all-projects-grid"
        ).scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    /* Create Button */
    function createButton(label, page, disabled = false) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "projects-pagination-button";
        button.textContent = label;
        button.disabled = disabled;
        button.addEventListener("click", () => {
            changePage(page);
        });

        return button;
    }

    /* Previous Button */
    const previousButton = createButton(
        "← Prev",
        currentProjectPage - 1,
        currentProjectPage === 1
    );

    previousButton.classList.add(
        "projects-pagination-prev"
    );

    pagination.appendChild(previousButton);

    /* Page Numbers */
    for (let page = 1; page <= totalPages; page++) {
        const button = createButton(
            String(page).padStart(2, "0"),
            page
        );

        button.setAttribute(
            "aria-label",
            `Page ${page}`
        );

        if (page === currentProjectPage) {
            button.classList.add("is-active");
            button.setAttribute(
                "aria-current",
                "page"
            );
        }

        pagination.appendChild(button);
    }


    /* Next Button */
    const nextButton = createButton(
        "Next →",
        currentProjectPage + 1,
        currentProjectPage >= totalPages
    );

    nextButton.classList.add(
        "projects-pagination-next"
    );

    pagination.appendChild(nextButton);

    /* Pagination Information */
    const firstProject = projects.length
        ? (currentProjectPage - 1) * PROJECTS_PER_PAGE + 1
        : 0;

    const lastProject = Math.min(
        currentProjectPage * PROJECTS_PER_PAGE,
        projects.length
    );

    info.textContent =
        `Showing ${firstProject}–${lastProject} of ${projects.length} projects`;

    /* Hide Pagination If Not Needed */
    pagination.hidden = totalPages <= 1;
}

/* Render Project Paragraphs */
function renderProjectParagraphs(container, paragraphs) {
    if (!container) return;

    container.querySelectorAll("p").forEach(p => p.remove());

    if (!Array.isArray(paragraphs)) return;

    paragraphs.forEach(text => {
        const paragraph = document.createElement("p");

        paragraph.textContent = text;

        container.appendChild(paragraph);
    });
}

/* Render Project Navigation */
function renderProjectNavigation(projects, projectIndex) {
    const navigation = document.querySelector(
        ".project-navigation"
    );

    if (!navigation) return;
    if (projects.length < 2) {
        navigation.style.display = "none";
        return;
    }

    navigation.style.display = "";

    /* Previous and Next Projects */
    const previousIndex =
        (projectIndex - 1 + projects.length) % projects.length;
    const nextIndex =
        (projectIndex + 1) % projects.length;
    const previousProject = projects[previousIndex];
    const nextProject = projects[nextIndex];

    /* Navigation Links */
    const previousLink = navigation.querySelector(
        ".project-navigation-prev"
    );
    const nextLink = navigation.querySelector(
        ".project-navigation-next"
    );

    /* Previous Project */
    previousLink.href =
        `project.html?id=${encodeURIComponent(previousProject.id)}`;
    previousLink.querySelector("strong").textContent =
        previousProject.title;

    /* Next Project */
    nextLink.href =
        `project.html?id=${encodeURIComponent(nextProject.id)}`;
    nextLink.querySelector("strong").textContent =
        nextProject.title;
    console.log("Project navigation rendered successfully");
}

/* Render Single Project */
function renderSingleProject(projects) {
    const hero = document.querySelector(".project-detail-hero");
    if (!hero) return;

    /* Get Project ID */
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get("id");
    const projectIndex = projects.findIndex(
        project => project.id === projectId
    );
    const project = projects[projectIndex];

    /* Project Not Found */
    if (!project) {
        window.location.replace("projects.html");
        return;
    }

    /* Browser Title */
    document.title = `William Carvalho | ${project.title}`;

    /* Project Hero */
    const meta = hero.querySelectorAll(
        ".project-detail-meta span"
    );
    meta[0].textContent =
        `[${String(projectIndex + 1).padStart(2, "0")}]`;
    meta[2].textContent = project.category;
    meta[4].textContent = project.year;
    const title = hero.querySelector("h1");
    title.textContent = project.title;
    const dot = document.createElement("span");
    dot.className = "section-dot";
    dot.textContent = ".";
    title.appendChild(dot);
    hero.querySelector(".project-detail-intro p").textContent =
        project.description;

    /* Live Website */
    const liveLink = hero.querySelector(
        ".project-detail-live-link"
    );

    if (project.liveUrl) {
        liveLink.href = project.liveUrl;
    } else {
        liveLink.style.display = "none";
    }

    /* Project Cover */
    const cover = document.querySelector(
        ".project-detail-cover img"
    );
    cover.src = project.cover || project.thumbnail;
    cover.alt = `${project.title} website project`;

    /* Project Details */
    const details = {
        role: project.role,
        services: (project.services || []).join(", "),
        stack: (project.stack || []).join(", "),
        year: project.year
    };

    document.querySelectorAll(".project-detail-row")
        .forEach(row => {
            const label = row.querySelector(
                ".project-detail-label"
            );

            const value = row.querySelector(
                ".project-detail-value"
            );

            const key = label.textContent.trim().toLowerCase();

            if (details[key]) {
                value.textContent = details[key];
            } else {
                row.style.display = "none";
            }
        });

    /* Project Overview */
    const overview = document.querySelector(
        ".project-overview-content"
    );

    renderProjectParagraphs(overview, project.overview);

    if (!project.overview?.length) {
        overview.style.display = "none";
        document.querySelector(
            ".project-overview-container"
        ).style.gridTemplateColumns = "1fr";
    }

    /* Challenge and Solution */
    const storySection = document.querySelector(
        ".project-story"
    );
    const storyBlocks = document.querySelectorAll(
        ".project-story-block"
    );

    renderProjectParagraphs(
        storyBlocks[0],
        project.challenge
    );

    renderProjectParagraphs(
        storyBlocks[1],
        project.solution
    );

    if (!project.challenge?.length) {
        storyBlocks[0].style.display = "none";
    }

    if (!project.solution?.length) {
        storyBlocks[1].style.display = "none";
    }

    if (!project.challenge?.length && !project.solution?.length) {
        storySection.style.display = "none";
    } else if (!project.challenge?.length || !project.solution?.length) {
        storySection.querySelector(
            ".project-story-container"
        ).style.gridTemplateColumns = "1fr";
    }

    /* Project Gallery */
    const gallerySection = document.querySelector(
        ".project-gallery"
    );

    const galleryGrid = document.querySelector(
        ".project-gallery-grid"
    );

    galleryGrid.replaceChildren();

    if (project.gallery?.length) {
        project.gallery.forEach(item => {

            const galleryItem = document.createElement("div");
            galleryItem.className = "project-gallery-item";
            const image = document.createElement("img");
            image.src = item.src;
            image.alt = item.alt || project.title;
            image.loading = "lazy";

            /* Lightbox Accessibility */
            image.tabIndex = 0;
            image.setAttribute("role", "button");
            image.setAttribute("aria-label", `Enlarge ${image.alt}`);
            galleryItem.appendChild(image);
            galleryGrid.appendChild(galleryItem);
        });

    } else {
        gallerySection.style.display = "none";
    }

    /* Project Results */
    const resultsSection = document.querySelector(
        ".project-results"
    );
    const resultsGrid = document.querySelector(
        ".project-results-grid"
    );

    resultsGrid.replaceChildren();
    if (project.results?.length) {
        project.results.forEach(result => {
            const item = document.createElement("div");
            item.className = "project-result-item";
            const value = document.createElement("strong");
            value.textContent = result.value;
            const label = document.createElement("span");
            label.textContent = result.label;
            item.append(value, label);
            resultsGrid.appendChild(item);
        });

    } else {
        resultsSection.style.display = "none";
    }

    /* Navigation - Next Step */
    renderProjectNavigation(projects, projectIndex);
    console.log("Single project rendered:", project.title);
}

/* Project Gallery Lighbox */
function initProjectLightbox() {
    const gallery = document.querySelector(".project-gallery-grid");
    if (!gallery) return;

    /* Create Lightbox */
    const lightbox = document.createElement("dialog");
    lightbox.className = "project-lightbox";
    lightbox.setAttribute("aria-label", "Image preview");
    lightbox.innerHTML = `
        <button type="button"
                class="project-lightbox-close"
                aria-label="Close image">
            &times;
        </button>
        <img class="project-lightbox-image" alt="">
    `;

    document.body.appendChild(lightbox);
    const lightboxImage = lightbox.querySelector(
        ".project-lightbox-image"
    );
    const closeButton = lightbox.querySelector(
        ".project-lightbox-close"
    );
    let activeImage = null;

    /* Open Lightbox */
    function openLightbox(image) {
        activeImage = image;
        lightboxImage.src = image.currentSrc || image.src;
        lightboxImage.alt = image.alt;
        lightbox.showModal();
    }

    gallery.addEventListener("click", event => {
        const image = event.target.closest(".project-gallery-item img");
        if (!image) return;
        openLightbox(image);
    });

    /* Keyboard Accessibility */
    gallery.addEventListener("keydown", event => {
        const image = event.target.closest(".project-gallery-item img");
        if (!image) return;
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openLightbox(image);
        }
    });

    /* Close Button */
    closeButton.addEventListener("click", () => {
        lightbox.close();
    });

    /* Close Outside Image */
    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) {
            lightbox.close();
        }
    });

    /* Restore Focus */
    lightbox.addEventListener("close", () => {
        lightboxImage.removeAttribute("src");
        activeImage?.focus({
            preventScroll: true
        });
    });
}

/* Initialize Lightbox */

document.addEventListener(
    "DOMContentLoaded",
    initProjectLightbox
);

/* Initialize Projects */
async function initProjects() {
    try {
        const projects = await fetchProjects();
        console.log("Projects loaded successfully:", projects);
        renderFeaturedProjects(projects);
        renderAllProjects(projects);
        renderSingleProject(projects);

    } catch (error) {
        console.error("Error loading projects:", error);
    }
}

/* Initialize */
document.addEventListener("DOMContentLoaded", initProjects);