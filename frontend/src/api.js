import axios from 'axios'
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'

export async function uploadSlide(formData){
  const res = await axios.post(`${API_BASE}/upload-slide`, formData, {
    headers:{'Content-Type':'multipart/form-data'}
  })
  return res.data
}
export async function ocrHandwriting(fileOrBlob){
  const fd = new FormData()
  fd.append('image', fileOrBlob)
  const res = await axios.post(`${API_BASE}/ocr/handwriting`, fd)
  return res.data
}
export async function ocrPrinted(fileOrBlob){
  const fd = new FormData()
  fd.append('image', fileOrBlob)
  const res = await axios.post(`${API_BASE}/ocr/printed`, fd)
  return res.data
}
export async function generateCaption(fileOrBlob){
  const fd = new FormData()
  fd.append('image', fileOrBlob)
  const res = await axios.post(`${API_BASE}/caption`, fd)
  return res.data
}
export async function summarizeText(payload){
  const res = await axios.post(`${API_BASE}/summarize`, payload)
  return res.data
}
export async function exportPdf(slideMeta){
  const res = await axios.get(`${API_BASE}/export/pdf`, { params: { slides: JSON.stringify(slideMeta) }, responseType: 'blob' })
  return res.data
}
