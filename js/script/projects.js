/* Projects Data */
const PROJECTS_DATA_URL = "./js/data/projects.json";

/* Fetch Projects */
async function fetchProjects() {
    const response = await fetch(PROJECTS_DATA_URL);
    if (!response.ok) {
        throw new Error(
            `Failed to load projects: ${response.status}`
        );
    }
    return await response.json();
}

/* Render Featured Projects */
function renderFeaturedProjects(projects) {
    const container = document.querySelector(
        "#featured-projects-grid"
    );

    if (!container) return;
    const featuredProjects = projects
        .filter(project => project.featured === true)
        .slice(0, 3);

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
function renderAllProjects(projects) {
    const container = document.querySelector("#all-projects-grid");
    if (!container) return;
    container.replaceChildren();

    projects.forEach((project, index) => {
        const projectUrl = `project.html?id=${encodeURIComponent(project.id)}`;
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

        const imageLink = article.querySelector(".project-showcase-image a");
        const image = article.querySelector("img");
        const meta = article.querySelectorAll(".project-showcase-meta span");

        imageLink.href = projectUrl;
        image.src = project.thumbnail;
        image.alt = project.title;
        image.loading = "lazy";
        meta[0].textContent = `[${String(index + 1).padStart(2, "0")}]`;
        meta[2].textContent = `${project.category} / ${project.year}`;
        article.querySelector("h2").textContent = project.title;
        article.querySelector("p").textContent = project.description;
        article.querySelector(".project-showcase-link").href = projectUrl;
        container.appendChild(article);
    });
    console.log(`All projects rendered: ${projects.length}`);
}

/* Initialize Projects */
async function initProjects() {
    try {
        const projects = await fetchProjects();
        console.log("Projects loaded successfully:", projects);
        renderFeaturedProjects(projects);
        renderAllProjects(projects);

    } catch (error) {
        console.error("Error loading projects:", error);
    }
}

/* Initialize */
document.addEventListener("DOMContentLoaded", initProjects);