import axios from "axios";

// No cookies or auth: the booking endpoints are public, so there's no
// withCredentials and no CSRF handling needed.
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api",
  timeout: 10_000,
  headers: { Accept: "application/json" },
});