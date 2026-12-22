import axios from "axios";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
const CSRF_HEADER_NAME = "X-CSRF-Token";
const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

let csrfToken = null;
let csrfRequest = null;

export const setCsrfToken = (token) => {
  csrfToken = token || null;
};

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use(async (config) => {
  const method = (config.method || "GET").toUpperCase();
  if (UNSAFE_METHODS.has(method)) {
    if (!csrfToken) {
      if (!csrfRequest) {
        csrfRequest = api
          .get("/auth/csrf")
          .then((response) => {
            csrfToken = response.data.csrf_token;
            return csrfToken;
          })
          .finally(() => {
            csrfRequest = null;
          });
      }
      await csrfRequest;
    }
    config.headers[CSRF_HEADER_NAME] = csrfToken;
  }
  return config;
});

export const fetchMyRecord = async () => {
  const response = await api.get("/records/me");
  return response.data;
};

export const fetchRecordsPage = async (limit = 10, offset = 0) => {
  const response = await api.get("/records/", { params: { limit, offset } });
  return response.data;
};

export const fetchDashboardSummary = async () => {
  const response = await api.get("/records/summary");
  return response.data;
};

export const fetchReadiness = async () => {
  const response = await api.get("/ready");
  return response.data;
};

export const fetchAllRecords = async () => {
  const response = await api.get("/records/", {
    params: { limit: 100, offset: 0 },
  });
  return response.data.items;
};

export const fetchRecordById = async (pid) => {
  if (!pid.trim()) throw new Error("Patient ID is required");
  const response = await api.get(`/records/id/${encodeURIComponent(pid)}`);
  return response.data;
};

export const fetchRecordsByName = async (name) => {
  if (!name.trim()) throw new Error("Patient name is required");
  const response = await api.get("/records/name", {
    params: { patient_name: name },
  });
  return response.data;
};

export const fetchRecordsByNameFuzzy = async (name, signal) => {
  if (!name.trim()) return [];
  const response = await api.get("/records/name/search", {
    params: { patient_name: name },
    signal,
  });
  return response.data;
};

export const admitPatient = async (patientData) => {
  const response = await api.post("/admit", patientData);
  return response.data;
};

export const fetchRecentAdmissionsCount = async () => {
  const response = await api.get("/records/recent-admissions");
  return response.data.count;
};

export const updatePatientRecord = async (updatedData) => {
  const response = await api.put("/patient/update", updatedData);
  return response.data;
};

export const dischargePatient = async (pid) => {
  if (!pid.trim()) throw new Error("Patient ID is required");
  const response = await api.delete(`/discharge/${encodeURIComponent(pid)}`);
  return response.data;
};

export const fetchRecentActivities = async (limit = 10) => {
  const response = await api.get("/activities/recent", { params: { limit } });
  return response.data.activities;
};
