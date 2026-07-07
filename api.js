/**
 * api.js — Tập trung tất cả hàm gọi MockAPI (fetch + $.ajax)
 * FreelanceBoard
 *
 * Dùng 2 project MockAPI riêng biệt:
 *   - PROJECT_1_URL : chứa resources  /services  và  /freelancers
 *   - PROJECT_2_URL : chứa resource   /requests
 *
 * Cách thay: vào mockapi.io → copy Base URL của từng project rồi dán vào đây.
 * VD: "https://66abc111.mockapi.io/api/v1"
 */

const PROJECT_1_URL = "https://69faea4a88a7af0ecca7f713.mockapi.io/api/v1"; // services + freelancers
const PROJECT_2_URL = "https://6a0163c536fb6ad04de0dc40.mockapi.io/api/v1"; // requests  ← thay bằng URL project 2

/* ============================================================
   SERVICES – dùng fetch() + Promise (.then/.catch)
   ============================================================ */

/**
 * Lấy tất cả dịch vụ
 * @returns {Promise<Array>}
 */
function getAllServices() {
  return fetch(`${PROJECT_1_URL}/services`)
    .then(function(res) {
      if (!res.ok) throw new Error("Lỗi HTTP: " + res.status);
      return res.json();
    });
}

/**
 * Thêm dịch vụ mới
 * @param {Object} serviceData
 * @returns {Promise<Object>}
 */
function createService(serviceData) {
  return fetch(`${PROJECT_1_URL}/services`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(serviceData)
  }).then(function(res) {
    if (!res.ok) throw new Error("Lỗi HTTP: " + res.status);
    return res.json();
  });
}

/**
 * Cập nhật dịch vụ
 * @param {string|number} id
 * @param {Object} serviceData
 * @returns {Promise<Object>}
 */
function updateService(id, serviceData) {
  return fetch(`${PROJECT_1_URL}/services/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(serviceData)
  }).then(function(res) {
    if (!res.ok) throw new Error("Lỗi HTTP: " + res.status);
    return res.json();
  });
}

/**
 * Xóa dịch vụ
 * @param {string|number} id
 * @returns {Promise<Object>}
 */
function deleteService(id) {
  return fetch(`${PROJECT_1_URL}/services/${id}`, { method: "DELETE" })
    .then(function(res) {
      if (!res.ok) throw new Error("Lỗi HTTP: " + res.status);
      return res.json();
    });
}

/* ============================================================
   FREELANCERS – dùng jQuery $.ajax()
   ============================================================ */

/**
 * Lấy tất cả freelancer bằng jQuery $.ajax
 * @returns {Promise<Array>}
 */
function getAllFreelancers() {
  return new Promise(function(resolve, reject) {
    $.ajax({
      url: `${PROJECT_1_URL}/freelancers`,
      method: "GET",
      dataType: "json",
      success: function(data) { resolve(data); },
      error: function(xhr, status, err) {
        reject(new Error("Lỗi tải freelancer: " + err));
      }
    });
  });
}

/* ============================================================
   REQUESTS – dùng fetch() + Promise
   ============================================================ */

/**
 * Lấy tất cả yêu cầu
 * @returns {Promise<Array>}
 */
function getAllRequests() {
  return fetch(`${PROJECT_2_URL}/requests`)
    .then(function(res) {
      if (!res.ok) throw new Error("Lỗi HTTP: " + res.status);
      return res.json();
    });
}

/**
 * Tạo yêu cầu mới
 * @param {Object} requestData
 * @returns {Promise<Object>}
 */
function createRequest(requestData) {
  return fetch(`${PROJECT_2_URL}/requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestData)
  }).then(function(res) {
    if (!res.ok) throw new Error("Lỗi HTTP: " + res.status);
    return res.json();
  });
}

/**
 * Cập nhật trạng thái yêu cầu bằng jQuery $.ajax (ít nhất 1 API dùng jQuery AJAX)
 * @param {string|number} id
 * @param {string} status
 * @returns {Promise<Object>}
 */
function updateRequestStatus(id, status) {
  return new Promise(function(resolve, reject) {
    $.ajax({
      url: `${PROJECT_2_URL}/requests/${id}`,
      method: "PUT",
      contentType: "application/json",
      data: JSON.stringify({ status: status }),
      success: function(data) { resolve(data); },
      error: function(xhr, st, err) {
        reject(new Error("Lỗi cập nhật yêu cầu: " + err));
      }
    });
  });
}