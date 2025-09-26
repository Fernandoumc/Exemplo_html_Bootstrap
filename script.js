const GOAL_COURSES = 10;

function showAlert(message, type = "success") {
  const container = document.getElementById("alertContainer");
  if (!container) return;
  const wrapper = document.createElement("div");
  wrapper.className = `alert alert-${type} alert-dismissible fade show`;
  wrapper.role = "alert";
  wrapper.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Fechar"></button>
  `;
  container.appendChild(wrapper);
  setTimeout(() => {
    const alert = bootstrap.Alert.getOrCreateInstance(wrapper);
    alert.close();
  }, 3500);
}

function showToast(message, theme = "primary") {
  const template = document.getElementById("toastTemplate");
  const container = document.getElementById("toastContainer");
  if (!template || !container) return;

  const clone = template.cloneNode(true);
  const id = `toast-${Date.now()}`;
  clone.id = id;
  clone.classList.remove("hide", "show", "text-bg-primary");
  clone.classList.add(`text-bg-${theme}`);
  clone.querySelector("#toastMessage").textContent = message;

  container.appendChild(clone);
  const toast = new bootstrap.Toast(clone, { delay: 2500 });
  toast.show();
  clone.addEventListener("hidden.bs.toast", () => clone.remove());
}

function initPopovers() {
  const triggers = Array.from(
    document.querySelectorAll('[data-bs-toggle="popover"], [data-bs-toggle-second="popover"]')
  );
  triggers.forEach((el) => new bootstrap.Popover(el));
}

function updateProgressBar() {
  const current = document.querySelectorAll("#coursesList .course-item").length;
  const percent = Math.min(100, Math.round((current / GOAL_COURSES) * 100));
  const bar = document.getElementById("coursesProgress");
  const txt = document.getElementById("progressText");
  if (bar) {
    bar.style.width = percent + "%";
    bar.textContent = percent + "%";
  }
  if (txt) txt.textContent = `${current} de ${GOAL_COURSES} cursos`;
}

let currentPage = 1;

function renderPagination(totalItems, itemsPerPage) {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const ul = document.getElementById("pagination");
  if (!ul) return;

  ul.innerHTML = "";

  const mkItem = (label, page, disabled = false, active = false) => {
    const li = document.createElement("li");
    li.className = `page-item ${disabled ? "disabled" : ""} ${active ? "active" : ""}`;
    const a = document.createElement("a");
    a.className = "page-link";
    a.href = "#sec-cursos";
    a.textContent = label;
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (!disabled) {
        currentPage = page;
        paginate();
        document.querySelector("#sec-cursos")?.scrollIntoView({ behavior: "smooth" });
      }
    });
    li.appendChild(a);
    return li;
  };

  ul.appendChild(mkItem("«", Math.max(1, currentPage - 1), currentPage === 1));
  for (let p = 1; p <= totalPages; p++) {
    ul.appendChild(mkItem(String(p), p, false, p === currentPage));
  }
  ul.appendChild(mkItem("»", Math.min(totalPages, currentPage + 1), currentPage === totalPages));
}

function paginate() {
  const list = document.getElementById("coursesList");
  if (!list) return;

  const perPage = Number(list.dataset.itemsPerPage) || 4;
  const all = Array.from(list.querySelectorAll(".course-item"));
  const filtered = all.filter((el) => el.style.display !== "none");
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  if (currentPage > totalPages) currentPage = totalPages;

  all.forEach((el) => (el.style.display = "none"));
  const start = (currentPage - 1) * perPage;
  const end = start + perPage;
  filtered.slice(start, end).forEach((el) => (el.style.display = "block"));

  renderPagination(total, perPage);
  updateProgressBar();
}

const badgesMap = {
  Idiomas: "primary",
  "Informática": "secondary",
  Administracao: "info",
  Educacional: "warning",
};

function createCourseCard(course) {
  const div = document.createElement("div");
  div.className = "col course-item";

  const badgeClass = badgesMap[course.type] || "dark";

  div.innerHTML = `
    <div class="card h-100 shadow-sm">
      <div class="card-body d-flex flex-column">
        <h5 class="card-title">${course.title}</h5>
        <span class="badge text-bg-${badgeClass} mb-2">${course.type}</span>
        <p class="card-text flex-grow-1">${course.description}</p>
        <p class="mb-1"><small><strong>Carga Horária:</strong> ${course.hours} h</small></p>
      </div>
    </div>
  `;

  return div;
}

const courses = [
  {
    title: "Curso de Inglês Avançado",
    type: "Idiomas",
    description: "Melhore seu inglês para níveis avançados com técnicas exclusivas.",
    hours: 60,
  },
  {
    title: "Excel para Iniciantes",
    type: "Informática",
    description: "Domine o básico do Excel e aprenda a usar funções essenciais.",
    hours: 40,
  },
  {
    title: "Administração de Empresas",
    type: "Administracao",
    description: "Conceitos fundamentais para gestão e administração empresarial.",
    hours: 80,
  },
  {
    title: "Pedagogia Moderna",
    type: "Educacional",
    description: "Metodologias atuais para educação infantil e fundamental.",
    hours: 70,
  },
  {
    title: "Inglês para Negócios",
    type: "Idiomas",
    description: "Comunicação em inglês focada no ambiente corporativo.",
    hours: 55,
  },
  {
    title: "Programação em JavaScript",
    type: "Informática",
    description: "Aprenda a desenvolver aplicações web interativas.",
    hours: 100,
  },
  {
    title: "Liderança e Gestão",
    type: "Administracao",
    description: "Técnicas e práticas para liderar equipes eficazmente.",
    hours: 50,
  },
  {
    title: "Técnicas de Ensino",
    type: "Educacional",
    description: "Ferramentas para melhorar o aprendizado dos alunos.",
    hours: 45,
  },
];

function loadCourses() {
  const list = document.getElementById("coursesList");
  if (!list) return;

  list.innerHTML = "";
  courses.forEach((course) => {
    list.appendChild(createCourseCard(course));
  });
}

function filterCourses(category = "all") {
  const items = document.querySelectorAll("#coursesList .course-item");
  items.forEach((item) => {
    if (
      category === "all" ||
      item.querySelector(".badge")?.textContent === category
    ) {
      item.style.display = "block";
    } else {
      item.style.display = "none";
    }
  });
  currentPage = 1;
  paginate();
}

function setFilterActive(category) {
  const dropdownItems = document.querySelectorAll("#categoryDropdown + ul .dropdown-item");
  dropdownItems.forEach((el) => {
    if (el.dataset.category === category) {
      el.classList.add("active");
    } else {
      el.classList.remove("active");
    }
  });
}

function handleFilterClick(e) {
  e.preventDefault();
  const category = e.target.dataset.category || "all";
  setFilterActive(category);
  filterCourses(category);
}

function handleFormRange() {
  const range = document.getElementById("range4");
  const label = document.getElementById("rangeValue");
  if (range && label) {
    label.textContent = `${range.value} h`;
    range.addEventListener("input", () => {
      label.textContent = `${range.value} h`;
    });
  }
}

function handleFormSubmission() {
  const form = document.getElementById("newCourseForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      e.stopPropagation();
      form.classList.add("was-validated");
      return;
    }

    // Captura valores
    const title = document.getElementById("courseTitle").value.trim();
    const type = document.getElementById("courseType").value;
    const description = document.getElementById("courseDescription").value.trim();
    const hours = document.getElementById("range4").value;

    // Adiciona novo curso ao array e à lista
    const newCourse = { title, type, description, hours: Number(hours) };
    courses.push(newCourse);

    // Atualiza a lista na UI, mantendo filtro ativo
    const activeCategory = document.querySelector("#categoryDropdown + ul .dropdown-item.active")?.dataset.category || "all";
    loadCourses();
    filterCourses(activeCategory);

    // Atualiza a barra de progresso
    updateProgressBar();

    // Fecha modal
    const modal = bootstrap.Modal.getInstance(document.getElementById("exampleModal"));
    modal.hide();

    // Reseta formulário
    form.reset();
    form.classList.remove("was-validated");
    document.getElementById("rangeValue").textContent = "50 h";

    showToast("Curso adicionado com sucesso!", "success");
  });
}

function init() {
  loadCourses();
  filterCourses("all");
  handleFormRange();

  // Eventos filtro dropdown
  const dropdownMenu = document.querySelector("#categoryDropdown + ul");
  if (dropdownMenu) {
    dropdownMenu.querySelectorAll(".dropdown-item").forEach((el) => {
      el.addEventListener("click", handleFilterClick);
    });
  }

  handleFormSubmission();
  initPopovers();

  // Inicializa ScrollSpy manualmente para evitar bugs
  const scrollSpy = bootstrap.ScrollSpy.getInstance(document.body);
  if (!scrollSpy) {
    new bootstrap.ScrollSpy(document.body, {
      target: "#navbarSpy",
      offset: 80,
    });
  }
}

window.addEventListener("DOMContentLoaded", init);
