import { useEffect, useState } from "react"
import { useRecruitmentStore } from "../../stores/recruitmentStore"
import Swal from "sweetalert2"
import Badge from "../../components/ui/Badge"
import api from "../../services/api"
import type { Applicant, ApplicantStatus, JobVacancy, VacancyStatus } from "../../types"

const formatRp = (n: number | null) => n ? new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n) : "-"

const empTypeLabel: Record<string, string> = { full_time: "Full Time", part_time: "Part Time", contract: "Kontrak", intern: "Magang" }
const statusLabel: Record<ApplicantStatus, [string, "default" | "green" | "red" | "blue" | "yellow"]> = {
  applied: ["Melamar", "default"], screening: ["Screening", "blue"], interview: ["Interview", "yellow"],
  offering: ["Offering", "blue"], hired: ["Diterima", "green"], rejected: ["Ditolak", "red"],
}
const vacancyStatusLabel: Record<VacancyStatus, [string, "default" | "green" | "red"]> = {
  open: ["Dibuka", "green"], closed: ["Ditutup", "red"], on_hold: ["Ditahan", "default"],
}

export default function RecruitmentPage() {
  const [tab, setTab] = useState<"vacancies" | "applicants">("vacancies")
  const vacancies = useRecruitmentStore((s) => s.vacancies)
  const applicants = useRecruitmentStore((s) => s.applicants)
  const loading = useRecruitmentStore((s) => s.loading)
  const fetchVacancies = useRecruitmentStore((s) => s.fetchVacancies)
  const fetchApplicants = useRecruitmentStore((s) => s.fetchApplicants)
  const createVacancy = useRecruitmentStore((s) => s.createVacancy)
  const updateVacancy = useRecruitmentStore((s) => s.updateVacancy)
  const deleteVacancy = useRecruitmentStore((s) => s.deleteVacancy)
  const createApplicant = useRecruitmentStore((s) => s.createApplicant)
  const updateApplicantStatus = useRecruitmentStore((s) => s.updateApplicantStatus)

  const [departments, setDepartments] = useState<any[]>([])
  const [positions, setPositions] = useState<any[]>([])
  const [showVacancyForm, setShowVacancyForm] = useState(false)
  const [showApplicantForm, setShowApplicantForm] = useState(false)
  const [vacancyForm, setVacancyForm] = useState({ title: "", department_id: "", position_id: "", description: "", requirements: "", employment_type: "full_time", salary_min: "", salary_max: "" })
  const [applicantForm, setApplicantForm] = useState({ job_vacancy_id: "", name: "", email: "", phone: "", cover_letter: "" })

  useEffect(() => {
    fetchVacancies()
    fetchApplicants()
    Promise.all([api.get("/departments"), api.get("/positions")]).then(([d, p]) => {
      setDepartments(d.data.data || [])
      setPositions(p.data.data || [])
    }).catch(() => {})
  }, [fetchVacancies, fetchApplicants])

  const handleCreateVacancy = async (e: React.FormEvent) => {
    e.preventDefault()
    const result = await createVacancy({ ...vacancyForm, salary_min: vacancyForm.salary_min || null, salary_max: vacancyForm.salary_max || null })
    if (result.success) {
      Swal.fire({ icon: "success", title: "Berhasil!", timer: 1500, showConfirmButton: false })
      setShowVacancyForm(false)
      setVacancyForm({ title: "", department_id: "", position_id: "", description: "", requirements: "", employment_type: "full_time", salary_min: "", salary_max: "" })
    }
  }

  const handleCreateApplicant = async (e: React.FormEvent) => {
    e.preventDefault()
    const result = await createApplicant(applicantForm)
    if (result.success) {
      Swal.fire({ icon: "success", title: "Berhasil!", timer: 1500, showConfirmButton: false })
      setShowApplicantForm(false)
      setApplicantForm({ job_vacancy_id: "", name: "", email: "", phone: "", cover_letter: "" })
    }
  }

  const handleStatusChange = async (applicant: Applicant, newStatus: ApplicantStatus) => {
    await updateApplicantStatus(applicant.id, { status: newStatus })
  }

  const handleDeleteVacancy = async (v: JobVacancy) => {
    const r = await Swal.fire({ title: "Hapus Lowongan?", text: v.title, icon: "warning", showCancelButton: true, confirmButtonText: "Hapus", confirmButtonColor: "#dc2626" })
    if (r.isConfirmed) await deleteVacancy(v.id)
  }

  const handleCloseVacancy = async (v: JobVacancy) => {
    await updateVacancy(v.id, { status: "closed" })
    Swal.fire({ icon: "success", title: "Lowongan ditutup", timer: 1500, showConfirmButton: false })
  }

  const inp = "w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Rekrutmen</h1>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button onClick={() => setTab("vacancies")} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${tab === "vacancies" ? "bg-white dark:bg-gray-600 shadow text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-400"}`}>Lowongan</button>
            <button onClick={() => setTab("applicants")} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${tab === "applicants" ? "bg-white dark:bg-gray-600 shadow text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-400"}`}>Pelamar</button>
          </div>
          {tab === "vacancies" && (
            <button onClick={() => setShowVacancyForm(!showVacancyForm)} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Buat Lowongan
            </button>
          )}
          {tab === "applicants" && (
            <button onClick={() => setShowApplicantForm(!showApplicantForm)} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Tambah Pelamar
            </button>
          )}
        </div>
      </div>

      {/* Vacancy Form */}
      {showVacancyForm && tab === "vacancies" && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 mb-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Buat Lowongan Baru</h2>
          <form onSubmit={handleCreateVacancy} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Judul Lowongan</label><input type="text" value={vacancyForm.title} onChange={(e) => setVacancyForm({ ...vacancyForm, title: e.target.value })} className={inp} required /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Departemen</label><select value={vacancyForm.department_id} onChange={(e) => setVacancyForm({ ...vacancyForm, department_id: e.target.value })} className={inp}><option value="">Pilih</option>{departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Posisi</label><select value={vacancyForm.position_id} onChange={(e) => setVacancyForm({ ...vacancyForm, position_id: e.target.value })} className={inp}><option value="">Pilih</option>{positions.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipe</label><select value={vacancyForm.employment_type} onChange={(e) => setVacancyForm({ ...vacancyForm, employment_type: e.target.value })} className={inp}><option value="full_time">Full Time</option><option value="part_time">Part Time</option><option value="contract">Kontrak</option><option value="intern">Magang</option></select></div>
              <div className="grid grid-cols-2 gap-2"><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gaji Min</label><input type="number" value={vacancyForm.salary_min} onChange={(e) => setVacancyForm({ ...vacancyForm, salary_min: e.target.value })} className={inp} /></div><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gaji Max</label><input type="number" value={vacancyForm.salary_max} onChange={(e) => setVacancyForm({ ...vacancyForm, salary_max: e.target.value })} className={inp} /></div></div>
              <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deskripsi</label><textarea value={vacancyForm.description} onChange={(e) => setVacancyForm({ ...vacancyForm, description: e.target.value })} rows={3} className={inp + " resize-none"} required /></div>
              <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Persyaratan</label><textarea value={vacancyForm.requirements} onChange={(e) => setVacancyForm({ ...vacancyForm, requirements: e.target.value })} rows={3} className={inp + " resize-none"} /></div>
            </div>
            <div className="flex gap-2"><button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">Simpan</button><button type="button" onClick={() => setShowVacancyForm(false)} className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">Batal</button></div>
          </form>
        </div>
      )}

      {/* Applicant Form */}
      {showApplicantForm && tab === "applicants" && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 mb-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Tambah Pelamar</h2>
          <form onSubmit={handleCreateApplicant} className="space-y-4 max-w-lg">
            <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Lowongan</label><select value={applicantForm.job_vacancy_id} onChange={(e) => setApplicantForm({ ...applicantForm, job_vacancy_id: e.target.value })} className={inp} required><option value="">Pilih Lowongan</option>{(vacancies.data || []).filter((v: any) => v.status === "open").map((v: any) => <option key={v.id} value={v.id}>{v.title}</option>)}</select></div>
            <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama</label><input type="text" value={applicantForm.name} onChange={(e) => setApplicantForm({ ...applicantForm, name: e.target.value })} className={inp} required /></div><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label><input type="email" value={applicantForm.email} onChange={(e) => setApplicantForm({ ...applicantForm, email: e.target.value })} className={inp} required /></div></div>
            <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telepon</label><input type="text" value={applicantForm.phone} onChange={(e) => setApplicantForm({ ...applicantForm, phone: e.target.value })} className={inp} /></div>
            <div className="flex gap-2"><button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">Simpan</button><button type="button" onClick={() => setShowApplicantForm(false)} className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">Batal</button></div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12"><p className="text-gray-500 dark:text-gray-400">Memuat...</p></div>
      ) : tab === "vacancies" ? (
        (vacancies.data || []).length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center"><p className="text-gray-400">Belum ada lowongan</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(vacancies.data || []).map((v: any) => (
              <div key={v.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100">{v.title}</h3>
                  <Badge variant={vacancyStatusLabel[v.status as VacancyStatus]?.[1] || "default"}>{vacancyStatusLabel[v.status as VacancyStatus]?.[0] || v.status}</Badge>
                </div>
                <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400 mb-3">
                  <p>{v.department?.name || "-"} • {empTypeLabel[v.employment_type] || v.employment_type}</p>
                  {(v.salary_min || v.salary_max) && <p className="font-medium text-gray-700 dark:text-gray-300">{formatRp(v.salary_min)} - {formatRp(v.salary_max)}</p>}
                  <p>{v.applicants_count || 0} pelamar</p>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{v.description}</p>
                <div className="flex gap-2">
                  {v.status === "open" && <button onClick={() => handleCloseVacancy(v)} className="text-xs text-orange-600 dark:text-orange-400 font-medium hover:text-orange-800">Tutup</button>}
                  <button onClick={() => handleDeleteVacancy(v)} className="text-xs text-red-600 dark:text-red-400 font-medium hover:text-red-800">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        (applicants.data || []).length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center"><p className="text-gray-400">Belum ada pelamar</p></div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Nama</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Lowongan</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Tanggal</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Aksi</th>
                </tr></thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-gray-900 dark:text-gray-300">
                  {(applicants.data || []).map((a: Applicant) => (
                    <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-4 py-3 font-medium">{a.name}</td>
                      <td className="px-4 py-3">{a.job_vacancy?.title || "-"}</td>
                      <td className="px-4 py-3">{a.email}</td>
                      <td className="px-4 py-3">{a.applied_at?.slice(0, 10)}</td>
                      <td className="px-4 py-3">
                        <select value={a.status} onChange={(e) => handleStatusChange(a, e.target.value as ApplicantStatus)}
                          className="text-xs px-2 py-1 border rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200">
                          <option value="applied">Melamar</option>
                          <option value="screening">Screening</option>
                          <option value="interview">Interview</option>
                          <option value="offering">Offering</option>
                          <option value="hired">Diterima</option>
                          <option value="rejected">Ditolak</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Badge variant={statusLabel[a.status]?.[1] || "default"}>{statusLabel[a.status]?.[0] || a.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  )
}
