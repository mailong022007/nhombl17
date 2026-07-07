/**
 * main.js — Logic trang khách hàng (index.html)
 * FreelanceBoard
 *
 * Kỹ thuật: Vanilla JS, DOM manipulation, filter, events,
 *           jQuery effects, Bootstrap Modal/Toast
 */

/* ============================================================
   STATE
   ============================================================ */
var allServices = [];
var allFreelancers = [];
var currentServiceSelected = null;

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", function() {
  loadServices();
  loadFreelancers();
  setupFilters();
  setupRequestForm();
  setupHeroSearch();
  setupNavbarScroll();
});

/* ============================================================
   NAVBAR SCROLL EFFECT (jQuery)
   ============================================================ */
function setupNavbarScroll() {
  $(window).on("scroll", function() {
    if ($(this).scrollTop() > 60) {
      $("#mainNav").addClass("scrolled");
    } else {
      $("#mainNav").removeClass("scrolled");
    }
  });
}

/* ============================================================
   LOAD SERVICES
   ============================================================ */
function loadServices() {
  var loadingEl = document.getElementById("servicesLoading");
  var gridEl = document.getElementById("servicesGrid");
  var errorEl = document.getElementById("servicesError");

  // Hiển thị skeleton
  loadingEl.innerHTML = createSkeletonHTML(6);
  $(loadingEl).show();
  $(gridEl).hide();
  $(errorEl).hide();

  getAllServices()
    .then(function(data) {
      allServices = Array.isArray(data) ? data : [];

      // Cập nhật stat
      document.getElementById("statServices").textContent = allServices.length;

      // Ẩn loading, hiện grid
      $(loadingEl).fadeOut(200, function() {
        renderServices(allServices);
        $(gridEl).fadeIn(300);
      });

      // Populate service select trong request form
      populateServiceSelect(allServices);
    })
    .catch(function(err) {
      console.error(err);
      $(loadingEl).hide();
      document.getElementById("servicesErrorMsg").textContent =
        "Không thể tải dịch vụ. " + err.message;
      $(errorEl).show();
    });
}

/* ============================================================
   RENDER SERVICES
   ============================================================ */
function renderServices(services) {
  var gridEl = document.getElementById("servicesGrid");
  var emptyEl = document.getElementById("emptyState");
  var countEl = document.getElementById("serviceCount");

  countEl.textContent = services.length + " dịch vụ";

  if (services.length === 0) {
    gridEl.innerHTML = "";
    $(emptyEl).fadeIn(200);
    return;
  }

  $(emptyEl).hide();

  var html = "";
  for (var i = 0; i < services.length; i++) {
    html += buildServiceCardHTML(services[i]);
  }
  gridEl.innerHTML = html;

  // Gắn sự kiện click vào card (DOM: querySelector, classList)
  var cards = gridEl.querySelectorAll(".service-card");
  for (var j = 0; j < cards.length; j++) {
    cards[j].addEventListener("click", function() {
      var id = this.getAttribute("data-id");
      openServiceModal(id);
    });
  }
}

/**
 * Tạo HTML cho một service card
 * @param {Object} svc
 * @returns {string}
 */
function buildServiceCardHTML(svc) {
  var imgHtml = svc.image
    ? `<img src="${svc.image}" class="service-card-img" alt="${svc.title}" onerror="handleImgError(this)">`
    : `<div class="service-card-img-placeholder"><i class="bi bi-image"></i></div>`;

  var price = typeof svc.price === "number" ? svc.price : Number(svc.price);

  return `
    <div class="col-sm-6 col-lg-4">
      <div class="service-card h-100" data-id="${svc.id}">
        ${imgHtml}
        <div class="service-card-body">
          <span class="service-card-category">${svc.category || "Khác"}</span>
          <div class="service-card-title">${svc.title}</div>
          <div class="service-card-desc">${svc.description || svc.desc || ""}</div>
        </div>
        <div class="service-card-footer">
          <span class="service-price">${formatMoney(price)}</span>
          <span class="service-freelancer">
            <i class="bi bi-person-circle"></i>
            ${svc.freelancerName || "Freelancer"}
          </span>
        </div>
      </div>
    </div>`;
}

/* ============================================================
   LOAD FREELANCERS
   ============================================================ */
function loadFreelancers() {
  var loadingEl = document.getElementById("freelancersLoading");
  var gridEl = document.getElementById("freelancersGrid");

  // Skeleton
  loadingEl.innerHTML = '<div class="col-12 text-center py-4"><div class="spinner-border text-accent"></div></div>';
  $(loadingEl).show();

  getAllFreelancers()
    .then(function(data) {
      allFreelancers = Array.isArray(data) ? data : [];
      document.getElementById("statFreelancers").textContent = allFreelancers.length;

      $(loadingEl).fadeOut(200, function() {
        renderFreelancers(allFreelancers);
        $(gridEl).fadeIn(300);
      });
    })
    .catch(function(err) {
      console.error(err);
      $(loadingEl).html('<div class="col-12"><div class="alert alert-warning">Không thể tải freelancer.</div></div>');
    });
}

/**
 * Render danh sách freelancer
 * @param {Array} freelancers
 */
function renderFreelancers(freelancers) {
  var gridEl = document.getElementById("freelancersGrid");
  var html = "";

  for (var i = 0; i < freelancers.length; i++) {
    var fl = freelancers[i];
    var skills = Array.isArray(fl.skills) ? fl.skills : (fl.skills ? fl.skills.split(",") : []);
    var skillsHtml = "";
    for (var k = 0; k < Math.min(skills.length, 3); k++) {
      skillsHtml += `<span class="skill-tag">${skills[k].trim()}</span>`;
    }

    html += `
      <div class="col-sm-6 col-lg-4">
        <div class="freelancer-card" data-id="${fl.id}">
          <img src="${fl.avatar || fl.image || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(fl.name) + '&background=f1f5f9&color=475569'}"
               class="freelancer-avatar" alt="${fl.name}" onerror="handleImgError(this)">
          <div class="flex-grow-1 min-width-0">
            <div class="freelancer-name">${fl.name}</div>
            <div class="text-muted small">${fl.title || fl.specialty || ""}</div>
            ${renderStars(fl.rating || 5)}
            <div class="freelancer-skills">${skillsHtml}</div>
          </div>
        </div>
      </div>`;
  }

  gridEl.innerHTML = html;

  // jQuery: gắn sự kiện click hiển thị modal freelancer
  $("#freelancersGrid .freelancer-card").on("click", function() {
    var id = $(this).data("id");
    openFreelancerModal(id);
  });
}

/* ============================================================
   MODAL: FREELANCER
   ============================================================ */
function openFreelancerModal(id) {
  var fl = getFreelancerById(allFreelancers, id);
  if (!fl) return;

  var skills = Array.isArray(fl.skills) ? fl.skills : (fl.skills ? fl.skills.split(",") : []);
  var skillsHtml = skills.map(function(s) {
    return `<span class="skill-tag">${s.trim()}</span>`;
  }).join("");

  var body = `
    <img src="${fl.avatar || fl.image || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(fl.name) + '&background=fed7aa&color=ea580c&size=200'}"
         class="fl-avatar" alt="${fl.name}" onerror="handleImgError(this)">
    <div class="fl-name mb-1">${fl.name}</div>
    <div class="text-muted mb-2">${fl.title || fl.specialty || "Freelancer chuyên nghiệp"}</div>
    ${renderStars(fl.rating || 5)}
    <p class="text-muted small mt-3 mb-2">${fl.bio || fl.description || "Freelancer tài năng, nhiều kinh nghiệm thực chiến."}</p>
    <div class="freelancer-skills justify-content-center mb-3">${skillsHtml}</div>
    <div class="d-flex gap-2 justify-content-center">
      <span class="badge bg-light text-dark border"><i class="bi bi-briefcase me-1"></i>${fl.projects || 0} dự án</span>
      <span class="badge bg-accent-light text-accent border border-warning-subtle"><i class="bi bi-star-fill me-1"></i>${fl.rating || 5}.0</span>
    </div>`;

  document.getElementById("freelancerModalBody").innerHTML = body;

  // jQuery: fadeIn modal
  $("#freelancerModal").modal("show");
}

/* ============================================================
   MODAL: SERVICE DETAIL
   ============================================================ */
function openServiceModal(id) {
  var svc = null;
  for (var i = 0; i < allServices.length; i++) {
    if (String(allServices[i].id) === String(id)) { svc = allServices[i]; break; }
  }
  if (!svc) return;

  currentServiceSelected = svc;
  var price = typeof svc.price === "number" ? svc.price : Number(svc.price);

  document.getElementById("serviceModalTitle").textContent = svc.title;
  document.getElementById("serviceModalBody").innerHTML = `
    <div class="row g-3">
      <div class="col-md-5">
        <img src="${svc.image || ''}" class="img-fluid rounded-3 w-100" style="height:220px;object-fit:cover;"
             alt="${svc.title}" onerror="handleImgError(this)">
      </div>
      <div class="col-md-7">
        <span class="service-card-category">${svc.category || "Khác"}</span>
        <h5 class="fw-bold mt-2 mb-1">${svc.title}</h5>
        <p class="text-muted small">${svc.description || svc.desc || ""}</p>
        <div class="d-flex align-items-center gap-3 mt-3">
          <div>
            <div class="text-muted small">Giá dịch vụ</div>
            <div class="service-price fs-5">${formatMoney(price)}</div>
          </div>
          <div>
            <div class="text-muted small">Freelancer</div>
            <div class="fw-semibold">${svc.freelancerName || "—"}</div>
          </div>
        </div>
      </div>
    </div>`;

  var modal = new bootstrap.Modal(document.getElementById("serviceModal"));
  modal.show();
}

// Nút "Thuê ngay" trong service modal
document.getElementById("serviceModalHireBtn").addEventListener("click", function() {
  var serviceModal = bootstrap.Modal.getInstance(document.getElementById("serviceModal"));
  if (serviceModal) serviceModal.hide();

  // Cuộn xuống form yêu cầu
  setTimeout(function() {
    document.getElementById("request-section").scrollIntoView({ behavior: "smooth" });
    // Pre-fill nếu có service
    if (currentServiceSelected) {
      var select = document.getElementById("reqService");
      var opt = select.querySelector(`option[value="${currentServiceSelected.id}"]`);
      if (opt) select.value = currentServiceSelected.id;
    }
  }, 300);
});

/* ============================================================
   FILTER LOGIC (JS filter() kết hợp nhiều tiêu chí)
   ============================================================ */
function setupFilters() {
  var categoryEl = document.getElementById("filterCategory");
  var priceEl = document.getElementById("filterPrice");
  var searchEl = document.getElementById("filterSearch");
  var clearBtn = document.getElementById("clearFilters");
  var resetBtn2 = document.getElementById("resetFilters2");

  // Vanilla JS events
  categoryEl.addEventListener("change", applyFilters);
  priceEl.addEventListener("change", applyFilters);
  searchEl.addEventListener("input", applyFilters);

  clearBtn.addEventListener("click", resetFilters);
  if (resetBtn2) resetBtn2.addEventListener("click", resetFilters);

  // Hero search
  document.getElementById("heroSearchBtn").addEventListener("click", function() {
    var q = document.getElementById("heroSearch").value.trim();
    document.getElementById("filterSearch").value = q;
    applyFilters();
    document.getElementById("services-section").scrollIntoView({ behavior: "smooth" });
  });
}

/**
 * Áp dụng bộ lọc kết hợp nhiều tiêu chí bằng JS filter()
 */
function applyFilters() {
  var category = document.getElementById("filterCategory").value;
  var maxPrice = document.getElementById("filterPrice").value;
  var search = document.getElementById("filterSearch").value.trim().toLowerCase();

  var filtered = allServices.filter(function(svc) {
    // Tiêu chí 1: lĩnh vực
    if (category && svc.category !== category) return false;

    // Tiêu chí 2: mức giá
    if (maxPrice) {
      var price = typeof svc.price === "number" ? svc.price : Number(svc.price);
      if (price > Number(maxPrice)) return false;
    }

    // Tiêu chí 3: từ khóa
    if (search) {
      var title = (svc.title || "").toLowerCase();
      var desc = (svc.description || svc.desc || "").toLowerCase();
      if (title.indexOf(search) === -1 && desc.indexOf(search) === -1) return false;
    }

    return true;
  });

  var gridEl = document.getElementById("servicesGrid");
  $(gridEl).fadeOut(150, function() {
    renderServices(filtered);
    $(gridEl).fadeIn(200);
  });
}

function resetFilters() {
  document.getElementById("filterCategory").value = "";
  document.getElementById("filterPrice").value = "";
  document.getElementById("filterSearch").value = "";
  applyFilters();
}

/* ============================================================
   HERO SEARCH INPUT (enter key)
   ============================================================ */
function setupHeroSearch() {
  document.getElementById("heroSearch").addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
      document.getElementById("heroSearchBtn").click();
    }
  });
}

/* ============================================================
   POPULATE SERVICE SELECT (request form)
   ============================================================ */
function populateServiceSelect(services) {
  var select = document.getElementById("reqService");
  // Xóa options cũ (giữ lại option đầu)
  while (select.options.length > 1) {
    select.remove(1);
  }
  for (var i = 0; i < services.length; i++) {
    var opt = document.createElement("option");
    opt.value = services[i].id;
    opt.textContent = services[i].title;
    select.appendChild(opt);
  }
}

/* ============================================================
   REQUEST FORM
   ============================================================ */
function setupRequestForm() {
  var form = document.getElementById("requestForm");
  var submitBtn = document.getElementById("reqSubmitBtn");

  form.addEventListener("submit", function(e) {
    e.preventDefault();

    var data = {
      name:      document.getElementById("reqName").value,
      email:     document.getElementById("reqEmail").value,
      serviceId: document.getElementById("reqService").value,
      desc:      document.getElementById("reqDesc").value
    };

    // Xóa lỗi cũ
    clearAllErrors([
      { fieldId: "reqName",    errorId: "reqNameError" },
      { fieldId: "reqEmail",   errorId: "reqEmailError" },
      { fieldId: "reqService", errorId: "reqServiceError" },
      { fieldId: "reqDesc",    errorId: "reqDescError" }
    ]);

    // Validate
    var result = validateRequestForm(data);
    if (!result.valid) {
      if (result.errors.name)      showFieldError("reqName",    "reqNameError",    result.errors.name);
      if (result.errors.email)     showFieldError("reqEmail",   "reqEmailError",   result.errors.email);
      if (result.errors.serviceId) showFieldError("reqService", "reqServiceError", result.errors.serviceId);
      if (result.errors.desc)      showFieldError("reqDesc",    "reqDescError",    result.errors.desc);
      return;
    }

    // Tìm tên dịch vụ
    var svcName = "";
    for (var i = 0; i < allServices.length; i++) {
      if (String(allServices[i].id) === String(data.serviceId)) {
        svcName = allServices[i].title; break;
      }
    }

    // Loading state
    submitBtn.querySelector(".btn-text").classList.add("d-none");
    submitBtn.querySelector(".btn-loading").classList.remove("d-none");
    submitBtn.disabled = true;

    var payload = {
      customerName:  data.name.trim(),
      customerEmail: data.email.trim(),
      serviceId:     data.serviceId,
      serviceName:   svcName,
      description:   data.desc.trim(),
      status:        "pending",
      createdAt:     new Date().toISOString()
    };

    createRequest(payload)
      .then(function() {
        // Reset form
        form.reset();

        // Hiện thông báo thành công (jQuery fadeIn)
        $("#reqSuccess").removeClass("d-none").hide().fadeIn(400);
        setTimeout(function() {
          $("#reqSuccess").fadeOut(400, function() {
            $(this).addClass("d-none");
          });
        }, 4000);

        showToast("mainToast", "mainToastBody", "Yêu cầu đã được gửi thành công!", "success");
      })
      .catch(function(err) {
        console.error(err);
        showToast("mainToast", "mainToastBody", "Gửi thất bại: " + err.message, "danger");
      })
      .finally(function() {
        submitBtn.querySelector(".btn-text").classList.remove("d-none");
        submitBtn.querySelector(".btn-loading").classList.add("d-none");
        submitBtn.disabled = false;
      });
  });

  // jQuery: real-time clear error on input
  $("#requestForm input, #requestForm select, #requestForm textarea").on("input change", function() {
    $(this).removeClass("is-invalid");
  });
}

/* ============================================================
   RETRY BUTTON
   ============================================================ */
document.getElementById("retryServices").addEventListener("click", function() {
  loadServices();
});
