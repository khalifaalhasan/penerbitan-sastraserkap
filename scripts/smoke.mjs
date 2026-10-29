const BASE = process.env.SMOKE_BASE ?? "http://127.0.0.1:4000";
const ORIGIN = process.env.SMOKE_ORIGIN ?? "http://localhost:3000";
const stamp = Date.now();
const admin = {
  email: process.env.SMOKE_ADMIN_EMAIL ?? "admin@serkap.local",
  password: process.env.SMOKE_ADMIN_PASSWORD ?? "Admin123!"
};
const writer = {
  email: process.env.SMOKE_USER_EMAIL ?? "penulis@serkap.local",
  password: process.env.SMOKE_USER_PASSWORD ?? "Penulis123!"
};
const smokeUserPassword = process.env.SMOKE_NEW_USER_PASSWORD ?? "SmokeUser123!";

let jar = new Map();
let adminJar = new Map();
let writerJar = new Map();
function useJar(next) { jar = new Map(next); }
function cookieHeader() {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}
function rememberCookies(headers) {
  const values = headers.getSetCookie?.() ?? [];
  for (const raw of values) {
    const [pair] = raw.split(";");
    const idx = pair.indexOf("=");
    if (idx > 0) jar.set(pair.slice(0, idx), pair.slice(idx + 1));
  }
}

let failures = 0;
function check(condition, label, details) {
  if (condition) {
    console.log(`PASS  ${label}`);
  } else {
    failures += 1;
    console.error(`FAIL  ${label}`, details === undefined ? "" : JSON.stringify(details).slice(0, 1200));
  }
}

async function request(method, path, { body, origin = ORIGIN, headers = {}, raw = false } = {}) {
  const finalHeaders = { Accept: "application/json", ...headers };
  if (origin) finalHeaders.Origin = origin;
  if (body !== undefined) finalHeaders["Content-Type"] = "application/json";
  const cookies = cookieHeader();
  if (cookies) finalHeaders.Cookie = cookies;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: finalHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
  rememberCookies(res.headers);
  const text = await res.text();
  let data = text;
  try { data = text ? JSON.parse(text) : null; } catch {}
  return { status: res.status, data, headers: res.headers, raw };
}

function dataOf(res) {
  return res.data?.data ?? res.data;
}

console.log(`Smoke target ${BASE}\n`);

const profile = await request("GET", "/api/v1/publisher-profile", { origin: null });
check(profile.status === 200, "public publisher profile 200", profile);
check(Boolean(dataOf(profile)?.name), "publisher profile has name", profile.data);

const guides = await request("GET", "/api/v1/upload-guides?type=SASTRA", { origin: null });
check(guides.status === 200, "public upload guides 200", guides);
check(Array.isArray(guides.data?.data ?? guides.data), "upload guides returns list", guides.data);

const catalog0 = await request("GET", "/api/v1/catalog?limit=5", { origin: null });
check(catalog0.status === 200, "public catalog 200", catalog0);
check(catalog0.data?.meta, "catalog has meta", catalog0.data);

const noOrigin = await request("POST", "/api/v1/submissions", { origin: null, body: {} });
check(noOrigin.status === 403, "mutating route without Origin 403", noOrigin);

const evilOrigin = await request("POST", "/api/v1/submissions", { origin: "http://evil.example", body: {} });
check(evilOrigin.status === 403, "mutating route with untrusted Origin 403", evilOrigin);

const adminLogin = await request("POST", "/api/auth/sign-in/email", { body: admin });
check(adminLogin.status === 200, "admin sign-in 200", adminLogin);
check(adminLogin.data?.user?.role === "ADMIN", "admin role ADMIN", adminLogin.data);

const adminSession = await request("GET", "/api/auth/get-session", { origin: null });
check(adminSession.status === 200 && adminSession.data?.user?.role === "ADMIN", "admin get-session", adminSession.data);
adminJar = new Map(jar);

const newEmail = `smoke.${stamp}@serkap.local`;
const createUser = await request("POST", "/api/auth/admin/create-user", {
  body: { email: newEmail, password: smokeUserPassword, name: "Smoke User", role: "USER" },
});
check(createUser.status === 200 || createUser.status === 201, "admin create-user success", createUser);
check(createUser.data?.user?.emailVerified === true, "admin-created user emailVerified true", createUser.data);
const createdUserId = createUser.data?.user?.id;

const removeUser = await request("POST", "/api/auth/admin/remove-user", { body: { userId: createdUserId } });
check(removeUser.status === 403, "admin remove-user forbidden", removeUser);

const banUser = await request("POST", "/api/auth/admin/ban-user", { body: { userId: createdUserId } });
check(banUser.status === 403, "admin ban-user forbidden", banUser);

const impersonate = await request("POST", "/api/auth/admin/impersonate-user", { body: { userId: createdUserId } });
check(impersonate.status === 403, "admin impersonate forbidden", impersonate);

const listUsers = await request("GET", "/api/auth/admin/list-users?limit=5", { origin: null });
check(listUsers.status === 200, "admin list-users allowed", listUsers);

const adminCreateSubmission = await request("POST", "/api/v1/submissions", {
  body: { title: "Admin should not create", description: "This request must be forbidden.", type: "PUISI" },
});
check(adminCreateSubmission.status === 403, "ADMIN cannot create submission", adminCreateSubmission);

const writerLogin = await request("POST", "/api/auth/sign-in/email", { body: writer });
check(writerLogin.status === 200, "writer sign-in 200", writerLogin);
check(writerLogin.data?.user?.role === "USER", "writer role USER", writerLogin.data);
writerJar = new Map(jar);

const created = await request("POST", "/api/v1/submissions", {
  body: {
    title: `Smoke Naskah ${stamp}`,
    description: "Naskah uji otomatis untuk memastikan alur editorial berjalan.",
    type: "SASTRA",
    isDraft: true,
    authorBio: { penName: "Smoke Penulis", bio: "Bio uji.", phone: "08123456789" },
  },
});
check(created.status === 201 && created.data?.status === "DRAFT", "create draft 201 DRAFT", created);
const submissionId = created.data?.id;

const updated = await request("PATCH", `/api/v1/submissions/${submissionId}`, {
  body: {
    title: `Smoke Naskah ${stamp} Revisi`,
    sastraDetail: { genre: "Fiksi", pageCount: 120, language: "Indonesia", isbn: "978-0000000000" },
  },
});
check(updated.status === 200 && updated.data?.status === "DRAFT", "update draft 200 DRAFT", updated);

const submitted = await request("PATCH", `/api/v1/submissions/${submissionId}`, {
  body: { isDraft: false, fileUrl: "https://example.com/naskah-smoke.pdf", fileName: "naskah-smoke.pdf" },
});
check(submitted.status === 200 && submitted.data?.status === "AWAITING_REVIEW", "submit draft -> AWAITING_REVIEW", submitted);

useJar(adminJar);
const adminList = await request("GET", "/api/v1/submissions?status=AWAITING_REVIEW&limit=20", { origin: null });
check(adminList.status === 200, "admin list AWAITING_REVIEW", adminList);
check((adminList.data?.data ?? []).some((x) => x.id === submissionId), "admin sees submitted item", adminList.data);

const adminNotifications = await request("GET", "/api/v1/notifications?limit=20", { origin: null });
check(adminNotifications.status === 200, "admin notifications 200", adminNotifications);
check((adminNotifications.data?.data ?? []).some((x) => x.relatedSubmissionId === submissionId), "admin notified on new submission", adminNotifications.data);

const inReview = await request("PATCH", `/api/v1/submissions/${submissionId}/status`, { body: { status: "IN_REVIEW" } });
check(inReview.status === 200 && inReview.data?.status === "IN_REVIEW", "AWAITING_REVIEW -> IN_REVIEW", inReview);
check(Boolean(inReview.data?.currentReviewer), "reviewer set during IN_REVIEW", inReview.data);

const actionRequired = await request("PATCH", `/api/v1/submissions/${submissionId}/status`, {
  body: { status: "ACTION_REQUIRED", note: "Perbaiki bagian akhir naskah." },
});
check(actionRequired.status === 200 && actionRequired.data?.status === "ACTION_REQUIRED", "IN_REVIEW -> ACTION_REQUIRED", actionRequired);
check(actionRequired.data?.currentReviewer === null, "reviewer cleared after ACTION_REQUIRED", actionRequired.data);

useJar(writerJar);
useJar(new Map());
const newUserLogin = await request("POST", "/api/auth/sign-in/email", {
  body: { email: newEmail, password: smokeUserPassword },
});
check(newUserLogin.status === 200, "admin-created user can sign in", newUserLogin);
const newUserJar = new Map(jar);
useJar(newUserJar);
const foreignRead = await request("GET", `/api/v1/submissions/${submissionId}`, { origin: null });
check(foreignRead.status === 404, "user cannot read another user submission", foreignRead);

useJar(writerJar);
const resubmitted = await request("POST", `/api/v1/submissions/${submissionId}/resubmit`, {
  body: { fileUrl: "https://example.com/naskah-smoke-v2.pdf", fileName: "naskah-smoke-v2.pdf", note: "Sudah diperbaiki." },
});
check(resubmitted.status === 201 && resubmitted.data?.status === "RESUBMITTED", "resubmit -> RESUBMITTED", resubmitted);

useJar(adminJar);
const reviewAgain = await request("PATCH", `/api/v1/submissions/${submissionId}/status`, { body: { status: "IN_REVIEW" } });
check(reviewAgain.status === 200 && reviewAgain.data?.status === "IN_REVIEW", "RESUBMITTED -> IN_REVIEW", reviewAgain);

const approved = await request("PATCH", `/api/v1/submissions/${submissionId}/status`, { body: { status: "APPROVED" } });
check(approved.status === 200 && approved.data?.status === "APPROVED", "IN_REVIEW -> APPROVED", approved);
check(Boolean(approved.data?.catalogEntry?.slug), "approval creates catalog entry slug", approved.data);
const slug = approved.data?.catalogEntry?.slug;

const publicDetail = await request("GET", `/api/v1/catalog/${slug}`, { origin: null });
check(publicDetail.status === 200, "public catalog detail 200", publicDetail);
check(publicDetail.data?.slug === slug, "public catalog detail slug matches", publicDetail.data);

useJar(writerJar);
const adminStatusAsUser = await request("PATCH", `/api/v1/submissions/${submissionId}/status`, { body: { status: "REJECTED", note: "no" } });
check(adminStatusAsUser.status === 403, "USER cannot change status", adminStatusAsUser);

useJar(writerJar);
const notifications = await request("GET", "/api/v1/notifications?limit=20", { origin: null });
check(notifications.status === 200, "user notifications 200", notifications);
const notification = (notifications.data?.data ?? [])[0];
check(Boolean(notification), "user has notification", notifications.data);

if (notification) {
  const marked = await request("PATCH", `/api/v1/notifications/${notification.id}/read`);
  check(marked.status === 200 && marked.data?.isRead === true, "mark notification read", marked);
}

const health = await request("GET", "/health", { origin: null });
check(health.status === 200 && ["ok", "degraded"].includes(health.data?.status), "health responds", health.data);

console.log(`\n${failures === 0 ? "SMOKE_OK" : `SMOKE_FAILED (${failures})`}`);
if (failures > 0) process.exitCode = 1;
