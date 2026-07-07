/**
 * utils.js — Các hàm tiện ích dùng chung
 * FreelanceBoard
 *
 * Bao gồm: validation, format tiền, toast, helpers
 */

/* ============================================================
   1. FORMAT TIỀN
   ============================================================ */

/**
 * Format số thành tiền VNĐ
 * @param {number} amount
 * @returns {string}
 */
function formatMoney(amount) {
  if (typeof amount !== "number" || isNaN(amount)) return "—";
  return amount.toLocaleString("vi-VN") + " ₫";
}

/* ============================================================
   2. VALIDATE URL ẢNH
   ============================================================ */

/**
 * Kiểm tra URL ảnh hợp lệ
 * @param {string} url
 * @returns {boolean}
 */
function isValidImageUrl(url) {
  if (!url || typeof url !== "string") return false;
  var trimmed = url.trim();
  // Phải bắt đầu bằng http/https và kết thúc bằng đuôi ảnh phổ biến, hoặc là URL dịch vụ ảnh
  var urlPattern = /^https?:\/\/.+/i;
  if (!urlPattern.test(trimmed)) return false;
  // Chấp nhận nếu có đuôi ảnh hoặc là domain ảnh phổ biến
  var imgPattern = /\.(jpg|jpeg|png|gif|webp|svg|avif)(\?.*)?$/i;
  var imgServices = /(unsplash|picsum|placeholder|imgur|cloudinary|via\.placeholder|loremflickr|pravatar|ui-avatars)/i;
  return imgPattern.test(trimmed) || imgServices.test(trimmed);
}

/* ============================================================
   3. VALIDATE FORM YÊU CẦU (public)
   ============================================================ */

/**
 * Validate form gửi yêu cầu
 * @param {Object} data - { name, email, serviceId, desc }
 * @returns {Object} - { valid: boolean, errors: {} }
 */
function validateRequestForm(data) {
  var errors = {};

  if (!data.name || data.name.trim().length < 2) {
    errors.name = "Họ tên không được để trống (ít nhất 2 ký tự)";
  }

  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email || !emailPattern.test(data.email.trim())) {
    errors.email = "Email không hợp lệ";
  }

  if (!data.serviceId || data.serviceId === "") {
    errors.serviceId = "Vui lòng chọn dịch vụ";
  }

  if (!data.desc || data.desc.trim().length < 10) {
    errors.desc = "Mô tả yêu cầu cần ít nhất 10 ký tự";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors: errors
  };
}

/* ============================================================
   4. VALIDATE FORM DỊCH VỤ (admin)
   ============================================================ */

/**
 * Validate form thêm/sửa dịch vụ
 * @param {Object} data
 * @returns {Object}
 */
function validateServiceForm(data) {
  var errors = {};

  if (!data.title || data.title.trim().length < 3) {
    errors.title = "Tên dịch vụ không được để trống (ít nhất 3 ký tự)";
  }

  if (!data.category || data.category === "") {
    errors.category = "Vui lòng chọn lĩnh vực";
  }

  var price = Number(data.price);
  if (!data.price || isNaN(price) || price <= 0) {
    errors.price = "Giá phải là số dương lớn hơn 0";
  }

  if (!data.freelancerId || data.freelancerId === "") {
    errors.freelancerId = "Vui lòng chọn freelancer";
  }

  if (!data.image || !isValidImageUrl(data.image)) {
    errors.image = "URL ảnh không hợp lệ (phải bắt đầu bằng http/https)";
  }

  if (!data.desc || data.desc.trim().length < 10) {
    errors.desc = "Mô tả cần ít nhất 10 ký tự";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors: errors
  };
}

/* ============================================================
   5. HIỂN THỊ / XÓA LỖI INLINE
   ============================================================ */

/**
 * Hiển thị lỗi bên dưới field
 * @param {string} fieldId
 * @param {string} errorId
 * @param {string} msg
 */
function showFieldError(fieldId, errorId, msg) {
  var field = document.getElementById(fieldId);
  var errorEl = document.getElementById(errorId);
  if (field) field.classList.add("is-invalid");
  if (errorEl) errorEl.textContent = msg;
}

/**
 * Xóa lỗi của 1 field
 * @param {string} fieldId
 * @param {string} errorId
 */
function clearFieldError(fieldId, errorId) {
  var field = document.getElementById(fieldId);
  var errorEl = document.getElementById(errorId);
  if (field) field.classList.remove("is-invalid");
  if (errorEl) errorEl.textContent = "";
}

/**
 * Xóa tất cả lỗi của form
 * @param {Array} pairs - mảng [{fieldId, errorId}]
 */
function clearAllErrors(pairs) {
  for (var i = 0; i < pairs.length; i++) {
    clearFieldError(pairs[i].fieldId, pairs[i].errorId);
  }
}

/* ============================================================
   6. TOAST NOTIFICATION
   ============================================================ */

/**
 * Hiển thị toast thông báo
 * @param {string} toastId - ID của element toast
 * @param {string} bodyId  - ID của element chứa text
 * @param {string} msg
 * @param {string} type - 'success' | 'danger' | 'info'
 */
function showToast(toastId, bodyId, msg, type) {
  var toastEl = document.getElementById(toastId);
  var bodyEl = document.getElementById(bodyId);
  if (!toastEl || !bodyEl) return;

  // Reset classes
  toastEl.classList.remove("text-bg-success", "text-bg-danger", "text-bg-info");
  var icons = { success: "✅ ", danger: "❌ ", info: "ℹ️ " };
  toastEl.classList.add("text-bg-" + (type || "info"));
  bodyEl.textContent = (icons[type] || "") + msg;

  var toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3500 });
  toast.show();
}

/* ============================================================
   7. BADGE TRẠNG THÁI YÊU CẦU
   ============================================================ */

/**
 * Trả về HTML badge theo status
 * @param {string} status
 * @returns {string}
 */
function getStatusBadge(status) {
  var map = {
    pending:    { cls: "status-pending",    label: "⏳ Chờ xử lý" },
    processing: { cls: "status-processing", label: "🔄 Đang xử lý" },
    done:       { cls: "status-done",       label: "✅ Hoàn thành" },
    rejected:   { cls: "status-rejected",   label: "❌ Từ chối" }
  };
  var item = map[status] || { cls: "status-pending", label: status };
  return `<span class="request-status-badge ${item.cls}">${item.label}</span>`;
}

/* ============================================================
   8. HELPERS
   ============================================================ */

/**
 * Lấy ảnh fallback nếu URL lỗi
 * @param {HTMLElement} imgEl
 */
function handleImgError(imgEl) {
  imgEl.onerror = null;
  imgEl.src = "https://ui-avatars.com/api/?name=Service&background=f1f5f9&color=94a3b8&size=200";
}

/**
 * Tạo mảng skeleton để hiển thị loading
 * @param {number} count
 * @returns {string} HTML
 */
function createSkeletonHTML(count) {
  var html = "";
  for (var i = 0; i < count; i++) {
    html += `
      <div class="col-sm-6 col-lg-4">
        <div class="skeleton-card">
          <div class="skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton-line w-75"></div>
            <div class="skeleton-line w-50 mt-2"></div>
            <div class="skeleton-line w-90 mt-2"></div>
            <div class="skeleton-line w-40 mt-3"></div>
          </div>
        </div>
      </div>`;
  }
  return html;
}

/**
 * Lấy avatar freelancer theo id
 * @param {Array} freelancers
 * @param {string|number} id
 * @returns {Object|null}
 */
function getFreelancerById(freelancers, id) {
  for (var i = 0; i < freelancers.length; i++) {
    if (String(freelancers[i].id) === String(id)) return freelancers[i];
  }
  return null;
}

/**
 * Tạo sao đánh giá
 * @param {number} rating - 1 đến 5
 * @returns {string} HTML
 */
function renderStars(rating) {
  var stars = "";
  var r = Math.round(rating) || 5;
  for (var i = 1; i <= 5; i++) {
    stars += i <= r ? "★" : "☆";
  }
  return `<span class="rating-stars">${stars}</span> <small class="text-muted">(${r}.0)</small>`;
}
