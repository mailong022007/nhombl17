/**
 * admin.js — Logic trang quản trị (admin.html)
 * FreelanceBoard
 *
 * Kỹ thuật: Vanilla JS + jQuery, CRUD đầy đủ, validation, Toast, Modal
 */

/* ============================================================
   STATE
   ============================================================ */
var adminServices = [];
var adminFreelancers = [];
var adminRequests = [];
var editingServiceId = null;
var deletingServiceId = null;
var currentRequestFilter = "";

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", function() {
  setupTabNavigation();
  loadAdminServices();
  loadAdminRequests();
  loadAdminFreelancers();
  setupServiceForm();
  setupDeleteModal();
  setupSearchService();
});

/* ============================================================
   TAB NAVIGATION (Vanilla JS + jQuery effects)
   ============================================================ */
function setupTabNavigation() {
  // Sidebar links (desktop)
  var sidebarLinks = document.querySelectorAll(".sidebar-link[data-tab]");
  for (var i = 0; i < sidebarLinks.length; i++) {
    sidebarLinks[i].addEventListener("click", function(e) {
      e.preventDefault();
      switchTab(this.getAttribute("data-tab"));
      // Cập nhật active
      document.querySelectorAll(".sidebar-link[data-tab]").forEach(function(l) { l.classList.remove("active"); });
      this.classList.add("active");
    });
  }

  // Mobile tab buttons (jQuery .on())
  $(".active-tab-btn, .btn[data-tab]").on("click", function() {
    var tab = $(this).data("tab");
    switchTab(tab);
    // Toggle active class
    $("[data-tab]").removeClass("active-tab-btn btn-accent").addClass("btn-outline-secondary");
    $(this).removeClass("btn-outline-secondary").addClass("btn-accent active-tab-btn");
  });
}

/**
 * Chuyển tab với jQuery slideDown effect
 * @param {string} tabName
 */
function switchTab(tabName) {
  // Ẩn tất cả tab
  document.querySelectorAll(".admin-tab").forEach(function(t) {
    $(t).hide();
    t.classList.add("d-none");
  });
  // Hiện tab được chọn
  var target = document.getElementById("tab-" + tabName);
  if (target) {
    target.classList.remove("d-none");
    $(target).slideDown(200);
  }
}

/* ============================================================
   LOAD ADMIN SERVICES
   ============================================================ */
function loadAdminServices() {
  var loadingEl = document.getElementById("adminServicesLoading");
  var errorEl = document.getElementById("adminServicesError");
  var tableWrap = document.getElementById("adminServicesTableWrap");

  $(loadingEl).show();
  $(errorEl).addClass("d-none");
  $(tableWrap).addClass("d-none");

  getAllServices()
    .then(function(data) {
      adminServices = Array.isArray(data) ? data : [];
      $(loadingEl).hide();
      $(tableWrap).removeClass("d-none");
      renderAdminServicesTable(adminServices);
      updateSidebarCounts();

      // Populate freelancer select trong form
      populateFreelancerSelect();
    })
    .catch(function(err) {
      $(loadingEl).hide();
      document.getElementById("adminServicesErrorMsg").textContent = err.message;
      $(errorEl).removeClass("d-none");
    });
}

/**
 * Render bảng dịch vụ admin
 * @param {Array} services
 */
function renderAdminServicesTable(services) {
  var tbody = document.getElementById("adminServicesTbody");
  if (services.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Chưa có dịch vụ nào</td></tr>`;
    return;
  }

  var html = "";
  for (var i = 0; i < services.length; i++) {
    var svc = services[i];
    var price = typeof svc.price === "number" ? svc.price : Number(svc.price);
    html += `
      <tr>
        <td class="text-muted">${i + 1}</td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${svc.image || ''}" class="service-thumb" alt="" onerror="handleImgError(this)">
            <div class="service-name-cell">
              ${svc.title}
              <br><small>${svc.description ? svc.description.substring(0, 50) + "…" : ""}</small>
            </div>
          </div>
        </td>
        <td>${svc.freelancerName || "—"}</td>
        <td><span class="service-card-category">${svc.category || "—"}</span></td>
        <td class="service-price">${formatMoney(price)}</td>
        <td class="text-center">
          <div class="d-flex gap-2 justify-content-center">
            <button class="btn btn-sm btn-outline-primary" onclick="openEditService('${svc.id}')">
              <i class="bi bi-pencil-fill"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="openDeleteService('${svc.id}', '${escapeHtml(svc.title)}')">
              <i class="bi bi-trash3-fill"></i>
            </button>
          </div>
        </td>
      </tr>`;
  }
  tbody.innerHTML = html;
}

/* ============================================================
   LOAD ADMIN REQUESTS
   ============================================================ */
function loadAdminRequests() {
  var loadingEl = document.getElementById("adminRequestsLoading");
  var errorEl = document.getElementById("adminRequestsError");
  var containerEl = document.getElementById("adminRequestsContainer");

  $(loadingEl).show();
  $(errorEl).addClass("d-none");
  $(containerEl).addClass("d-none");

  getAllRequests()
    .then(function(data) {
      adminRequests = Array.isArray(data) ? data : [];
      $(loadingEl).hide();
      $(containerEl).removeClass("d-none");
      renderRequestsGrid(adminRequests);
      updateSidebarCounts();
    })
    .catch(function(err) {
      $(loadingEl).hide();
      document.getElementById("adminRequestsErrorMsg").textContent = err.message;
      $(errorEl).removeClass("d-none");
    });
}

/**
 * Render grid yêu cầu
 * @param {Array} requests
 */
function renderRequestsGrid(requests) {
  var grid = document.getElementById("requestsGrid");
  var emptyEl = document.getElementById("requestsEmpty");

  // Lọc theo trạng thái
  var filtered = requests.filter(function(r) {
    if (!currentRequestFilter) return true;
    return r.status === currentRequestFilter;
  });

  if (filtered.length === 0) {
    grid.innerHTML = "";
    $(emptyEl).removeClass("d-none");
    return;
  }

  $(emptyEl).addClass("d-none");
  var html = "";
  for (var i = 0; i < filtered.length; i++) {
    var req = filtered[i];
    var dateStr = req.createdAt ? new Date(req.createdAt).toLocaleDateString("vi-VN") : "—";
    html += `
      <div class="col-md-6 col-xl-4">
        <div class="request-item-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <div class="fw-bold">${req.customerName || req.name || "Khách hàng"}</div>
              <div class="text-muted small">${req.customerEmail || req.email || ""}</div>
            </div>
            ${getStatusBadge(req.status || "pending")}
          </div>
          <div class="text-muted small mb-1"><i class="bi bi-briefcase me-1"></i>${req.serviceName || "Dịch vụ"}</div>
          <div class="text-muted small mb-3" style="font-size:.8rem;">${(req.description || req.desc || "").substring(0, 100)}${(req.description || req.desc || "").length > 100 ? "…" : ""}</div>
          <div class="d-flex justify-content-between align-items-center">
            <small class="text-muted"><i class="bi bi-calendar3 me-1"></i>${dateStr}</small>
            <select class="form-select form-select-sm w-auto" onchange="changeRequestStatus('${req.id}', this.value)">
              <option value="pending"    ${req.status === "pending"    ? "selected" : ""}>⏳ Chờ xử lý</option>
              <option value="processing" ${req.status === "processing" ? "selected" : ""}>🔄 Đang xử lý</option>
              <option value="done"       ${req.status === "done"       ? "selected" : ""}>✅ Hoàn thành</option>
              <option value="rejected"   ${req.status === "rejected"   ? "selected" : ""}>❌ Từ chối</option>
            </select>
          </div>
        </div>
      </div>`;
  }
  grid.innerHTML = html;
}

/**
 * Đổi trạng thái yêu cầu (dùng updateRequestStatus từ api.js - jQuery ajax)
 * @param {string} id
 * @param {string} status
 */
function changeRequestStatus(id, status) {
  updateRequestStatus(id, status)
    .then(function() {
      // Cập nhật local state
      for (var i = 0; i < adminRequests.length; i++) {
        if (String(adminRequests[i].id) === String(id)) {
          adminRequests[i].status = status; break;
        }
      }
      showToast("adminToast", "adminToastBody", "Đã cập nhật trạng thái yêu cầu!", "success");
      renderRequestsGrid(adminRequests);
      updateSidebarCounts();
    })
    .catch(function(err) {
      showToast("adminToast", "adminToastBody", "Lỗi: " + err.message, "danger");
    });
}

// Filter buttons (jQuery .on())
$(document).on("click", ".status-filter", function() {
  $(".status-filter").removeClass("active");
  $(this).addClass("active");
  currentRequestFilter = $(this).data("status");
  renderRequestsGrid(adminRequests);
});

/* ============================================================
   LOAD ADMIN FREELANCERS
   ============================================================ */
function loadAdminFreelancers() {
  var loadingEl = document.getElementById("adminFreelancersLoading");
  var gridEl = document.getElementById("adminFreelancersGrid");

  $(loadingEl).show();

  getAllFreelancers()
    .then(function(data) {
      adminFreelancers = Array.isArray(data) ? data : [];
      $(loadingEl).hide();
      renderAdminFreelancers(adminFreelancers);
      $(gridEl).removeClass("d-none").hide().fadeIn(300);
      updateSidebarCounts();
      populateFreelancerSelect();
    })
    .catch(function(err) {
      $(loadingEl).html('<div class="col-12"><div class="alert alert-warning">Không thể tải: ' + err.message + '</div></div>');
    });
}

function renderAdminFreelancers(freelancers) {
  var grid = document.getElementById("adminFreelancersGrid");
  var html = "";
  for (var i = 0; i < freelancers.length; i++) {
    var fl = freelancers[i];
    html += `
      <div class="col-sm-6 col-lg-4">
        <div class="admin-fl-card">
          <img src="${fl.avatar || fl.image || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(fl.name) + '&background=f1f5f9&color=475569'}"
               class="admin-fl-avatar" alt="${fl.name}" onerror="handleImgError(this)">
          <div>
            <div class="fw-bold">${fl.name}</div>
            <div class="text-muted small">${fl.title || fl.specialty || ""}</div>
            ${renderStars(fl.rating || 5)}
          </div>
        </div>
      </div>`;
  }
  grid.innerHTML = html;
}

/* ============================================================
   POPULATE FREELANCER SELECT
   ============================================================ */
function populateFreelancerSelect() {
  var sel = document.getElementById("svcFreelancer");
  while (sel.options.length > 1) sel.remove(1);
  for (var i = 0; i < adminFreelancers.length; i++) {
    var opt = document.createElement("option");
    opt.value = adminFreelancers[i].id;
    opt.textContent = adminFreelancers[i].name;
    sel.appendChild(opt);
  }
}

/* ============================================================
   SIDEBAR COUNTS
   ============================================================ */
function updateSidebarCounts() {
  var totalServices = adminServices.length;
  var pendingReqs = adminRequests.filter(function(r) { return r.status === "pending"; }).length;
  var totalFreelancers = adminFreelancers.length;

  document.getElementById("sidebarServiceCount").textContent = totalServices;
  document.getElementById("sidebarRequestCount").textContent = pendingReqs;
  document.getElementById("totalServices").textContent = totalServices;
  document.getElementById("totalRequests").textContent = adminRequests.length;
  document.getElementById("totalFreelancers").textContent = totalFreelancers;
}

/* ============================================================
   SERVICE FORM — ADD / EDIT
   ============================================================ */
function setupServiceForm() {
  var saveBtn = document.getElementById("saveServiceBtn");

  saveBtn.addEventListener("click", function() {
    saveService();
  });

  // Reset form khi đóng modal
  document.getElementById("serviceFormModal").addEventListener("hidden.bs.modal", function() {
    resetServiceForm();
  });

  // Nút "Thêm dịch vụ"
  document.getElementById("addServiceBtn").addEventListener("click", function() {
    editingServiceId = null;
    document.getElementById("serviceFormTitle").innerHTML =
      '<i class="bi bi-plus-circle me-2 text-accent"></i>Thêm dịch vụ mới';
  });

  // jQuery: real-time clear error
  $("#serviceForm input, #serviceForm select, #serviceForm textarea").on("input change", function() {
    $(this).removeClass("is-invalid");
  });
}

/**
 * Mở form sửa dịch vụ
 * @param {string} id
 */
function openEditService(id) {
  var svc = null;
  for (var i = 0; i < adminServices.length; i++) {
    if (String(adminServices[i].id) === String(id)) { svc = adminServices[i]; break; }
  }
  if (!svc) return;

  editingServiceId = id;
  document.getElementById("serviceFormTitle").innerHTML =
    '<i class="bi bi-pencil me-2 text-accent"></i>Sửa dịch vụ';

  // Fill form
  document.getElementById("svcTitle").value = svc.title || "";
  document.getElementById("svcCategory").value = svc.category || "";
  document.getElementById("svcPrice").value = svc.price || "";
  document.getElementById("svcFreelancer").value = svc.freelancerId || svc.freelancer_id || "";
  document.getElementById("svcImage").value = svc.image || "";
  document.getElementById("svcDesc").value = svc.description || svc.desc || "";

  var modal = new bootstrap.Modal(document.getElementById("serviceFormModal"));
  modal.show();
}

/**
 * Lưu dịch vụ (tạo mới hoặc cập nhật)
 */
function saveService() {
  var data = {
    title:        document.getElementById("svcTitle").value,
    category:     document.getElementById("svcCategory").value,
    price:        document.getElementById("svcPrice").value,
    freelancerId: document.getElementById("svcFreelancer").value,
    image:        document.getElementById("svcImage").value,
    desc:         document.getElementById("svcDesc").value,
    description:  document.getElementById("svcDesc").value
  };

  // Clear cũ
  clearAllErrors([
    { fieldId: "svcTitle",      errorId: "svcTitleError" },
    { fieldId: "svcCategory",   errorId: "svcCategoryError" },
    { fieldId: "svcPrice",      errorId: "svcPriceError" },
    { fieldId: "svcFreelancer", errorId: "svcFreelancerError" },
    { fieldId: "svcImage",      errorId: "svcImageError" },
    { fieldId: "svcDesc",       errorId: "svcDescError" }
  ]);

  // Validate
  var result = validateServiceForm(data);
  if (!result.valid) {
    if (result.errors.title)        showFieldError("svcTitle",      "svcTitleError",      result.errors.title);
    if (result.errors.category)     showFieldError("svcCategory",   "svcCategoryError",   result.errors.category);
    if (result.errors.price)        showFieldError("svcPrice",      "svcPriceError",      result.errors.price);
    if (result.errors.freelancerId) showFieldError("svcFreelancer", "svcFreelancerError", result.errors.freelancerId);
    if (result.errors.image)        showFieldError("svcImage",      "svcImageError",      result.errors.image);
    if (result.errors.desc)         showFieldError("svcDesc",       "svcDescError",       result.errors.desc);
    return;
  }

  // Tìm tên freelancer
  var flName = "";
  for (var i = 0; i < adminFreelancers.length; i++) {
    if (String(adminFreelancers[i].id) === String(data.freelancerId)) {
      flName = adminFreelancers[i].name; break;
    }
  }

  var payload = {
    title:          data.title.trim(),
    category:       data.category,
    price:          Number(data.price),
    freelancerId:   data.freelancerId,
    freelancerName: flName,
    image:          data.image.trim(),
    description:    data.desc.trim()
  };

  // Loading btn
  var saveBtn = document.getElementById("saveServiceBtn");
  saveBtn.querySelector(".btn-text").classList.add("d-none");
  saveBtn.querySelector(".btn-loading").classList.remove("d-none");
  saveBtn.disabled = true;

  var promise = editingServiceId
    ? updateService(editingServiceId, payload)
    : createService(payload);

  promise
    .then(function() {
      var modal = bootstrap.Modal.getInstance(document.getElementById("serviceFormModal"));
      if (modal) modal.hide();
      showToast("adminToast", "adminToastBody",
        editingServiceId ? "Dịch vụ đã được cập nhật!" : "Dịch vụ mới đã được thêm!",
        "success"
      );
      loadAdminServices();
      editingServiceId = null;
    })
    .catch(function(err) {
      showToast("adminToast", "adminToastBody", "Lỗi: " + err.message, "danger");
    })
    .finally(function() {
      saveBtn.querySelector(".btn-text").classList.remove("d-none");
      saveBtn.querySelector(".btn-loading").classList.add("d-none");
      saveBtn.disabled = false;
    });
}

function resetServiceForm() {
  document.getElementById("serviceForm").reset();
  clearAllErrors([
    { fieldId: "svcTitle",      errorId: "svcTitleError" },
    { fieldId: "svcCategory",   errorId: "svcCategoryError" },
    { fieldId: "svcPrice",      errorId: "svcPriceError" },
    { fieldId: "svcFreelancer", errorId: "svcFreelancerError" },
    { fieldId: "svcImage",      errorId: "svcImageError" },
    { fieldId: "svcDesc",       errorId: "svcDescError" }
  ]);
  editingServiceId = null;
}

/* ============================================================
   DELETE SERVICE
   ============================================================ */
function openDeleteService(id, title) {
  deletingServiceId = id;
  document.getElementById("deleteModalMsg").textContent =
    'Bạn có chắc muốn xóa dịch vụ "' + title + '"? Hành động này không thể hoàn tác.';
  var modal = new bootstrap.Modal(document.getElementById("deleteModal"));
  modal.show();
}

function setupDeleteModal() {
  document.getElementById("confirmDeleteBtn").addEventListener("click", function() {
    if (!deletingServiceId) return;

    var btn = this;
    btn.querySelector(".btn-text").classList.add("d-none");
    btn.querySelector(".btn-loading").classList.remove("d-none");
    btn.disabled = true;

    deleteService(deletingServiceId)
      .then(function() {
        var modal = bootstrap.Modal.getInstance(document.getElementById("deleteModal"));
        if (modal) modal.hide();
        showToast("adminToast", "adminToastBody", "Dịch vụ đã bị xóa thành công!", "success");
        loadAdminServices();
        deletingServiceId = null;
      })
      .catch(function(err) {
        showToast("adminToast", "adminToastBody", "Lỗi xóa: " + err.message, "danger");
      })
      .finally(function() {
        btn.querySelector(".btn-text").classList.remove("d-none");
        btn.querySelector(".btn-loading").classList.add("d-none");
        btn.disabled = false;
      });
  });
}

/* ============================================================
   SEARCH SERVICE (admin)
   ============================================================ */
function setupSearchService() {
  document.getElementById("adminSearchService").addEventListener("input", function() {
    var q = this.value.trim().toLowerCase();
    var filtered = adminServices.filter(function(svc) {
      return (svc.title || "").toLowerCase().indexOf(q) !== -1 ||
             (svc.category || "").toLowerCase().indexOf(q) !== -1;
    });
    renderAdminServicesTable(filtered);
  });

  // Retry button
  document.getElementById("retryAdminServices").addEventListener("click", function() {
    loadAdminServices();
  });
}

/* ============================================================
   HELPERS
   ============================================================ */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
