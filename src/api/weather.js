// src/api/weather.js
const BASE = "https://sparkling-band-9c0b.mato1494-2025.workers.dev/api";

// 現在の天気（/data/2.5/weather 相当）
export async function fetchCurrent(lat, lon) {
  return await fetch(`${BASE}/weather?lat=${lat}&lon=${lon}`);
}

// 5日間/3時間ごとの予報（/data/2.5/forecast 相当）
export async function fetchFuture(lat, lon) {
  return await fetch(`${BASE}/forecast?lat=${lat}&lon=${lon}`);
}