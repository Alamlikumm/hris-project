import { useEffect, useState } from "react"
import { usePayrollStore } from "../../stores/payrollStore"
import { usePermission } from "../../hooks/usePermission"
import Swal from "sweetalert2"
import Badge from "../../components/ui/Badge"
import Button from "../../components/ui/Button"
import Pagination from "../../components/ui/Pagination"
import EmptyState from "../../components/ui/EmptyState"
import Modal from "../../components/ui/Modal"
import type { Payroll, PayrollStatus } from "../../types"

const formatRupiah = (num: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num || 0)

export default function PayrollPage() {
  const { can } = usePermission()
  const payrolls = usePayrollStore((s) => s.payrolls)
  const loading = usePayrollStore((s) => s.loading)
  const generating = usePayrollStore((s) => s.generating)
  const period = usePayrollStore((s) => s.period)
  const page = usePayrollStore((s) => s.page)
  const selectedPayroll = usePayrollStore((s) => s.selectedPayroll)
  const setPeriod = usePayrollStore((s) => s.setPeriod)
  const setPage = usePayrollStore((s) => s.setPage)
  const fetchPayrolls = usePayrollStore((s) => s.fetchPayrolls)
  const generatePayroll = usePayrollStore((s) => s.generatePayroll)
  const payPayroll = usePayrollStore((s) => s.payPayroll)
  const payAllPayrolls = usePayrollStore((s) => s.payAllPayrolls)
  const deleteDraft = usePayrollStore((s) => s.deleteDraft)
  const fetchPayrollDetail = usePayrollStore((s) => s.fetchPayrollDetail)
  const clearSelected = usePayrollStore((s) => s.clearSelected)

  const [showDetail, setShowDetail] = useState(false)

  useEffect(() => { fetchPayrolls() }, [period, page, fetchPayrolls])

  const handleGenerate = async () => {
    const confirm = await Swal.fire({
      title: "Generate Payroll?",
      text: `Generate payroll untuk periode ${period}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Generate",
      cancelButtonText: "Batal",
      confirmButtonColor: "#16a34a",
      reverseButtons: true,
    })
    if (!confirm.isConfirmed) return

    const result = await generatePayroll()
    if (result.success) {
      Swal.fire({
        icon: "success",
        title: "Proses Berjalan",
        text: "Payroll sedang digenerate di latar belakang. Silakan muat ulang halaman beberapa saat lagi.",
        timer: 3000,
        showConfirmButton: false,
      })
      setTimeout(() => fetchPayrolls(), 3000)
    } else if (result.message?.includes("sudah ada")) {
      // Period already exists — offer to re-generate
      const regenConfirm = await Swal.fire({
        title: "Payroll Sudah Ada",
        text: `${result.message}. Hapus draft yang ada dan generate ulang?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Ya, Generate Ulang",
        cancelButtonText: "Batal",
        confirmButtonColor: "#dc2626",
        reverseButtons: true,
      })
      if (!regenConfirm.isConfirmed) return

      // Delete existing drafts for this period, then regenerate
      const drafts = payrolls?.data?.filter((p) => p.status === "draft") || []
      for (const d of drafts) {
        await deleteDraft(d.id)
      }
      const retryResult = await generatePayroll()
      if (retryResult.success) {
        Swal.fire({ icon: "success", title: "Berhasil!", text: retryResult.message || "Payroll berhasil di-generate ulang", timer: 2000, showConfirmButton: false })
      } else {
        Swal.fire({ icon: "error", title: "Gagal", text: retryResult.message || "Gagal generate payroll" })
      }
    } else {
      Swal.fire({ icon: "error", title: "Gagal", text: result.message || "Gagal generate payroll" })
    }
  }

  const handlePayAll = async () => {
    const r = await Swal.fire({ title: "Bayar Semua?", text: `Bayar semua draft payroll periode ${period}?`, icon: "question", showCancelButton: true, confirmButtonText: "Ya, Bayar Semua", confirmButtonColor: "#16a34a" })
    if (!r.isConfirmed) return
    const result = await payAllPayrolls()
    if (result.success) Swal.fire({ icon: "success", title: "Berhasil!", text: result.message, timer: 1500, showConfirmButton: false })
  }

  const handlePay = async (payroll: Payroll) => {
    const result = await Swal.fire({ title: "Konfirmasi Pembayaran", text: `Bayar payroll ${payroll.employee?.full_name} periode ${payroll.period}?`, icon: "question", showCancelButton: true, confirmButtonText: "Ya, Bayar", cancelButtonText: "Batal", confirmButtonColor: "#16a34a" })
    if (!result.isConfirmed) return
    const ok = await payPayroll(payroll.id)
    if (ok) Swal.fire({ icon: "success", title: "Berhasil!", text: "Pembayaran berhasil", timer: 1500, showConfirmButton: false })
    else Swal.fire({ icon: "error", title: "Gagal", text: "Gagal membayar payroll" })
  }

  const handleDeleteDraft = async (payroll: Payroll) => {
    const result = await Swal.fire({ title: "Hapus Draft?", text: `Hapus draft payroll ${payroll.employee?.full_name}?`, icon: "warning", showCancelButton: true, confirmButtonText: "Ya, Hapus", confirmButtonColor: "#dc2626" })
    if (!result.isConfirmed) return
    const ok = await deleteDraft(payroll.id)
    if (ok) Swal.fire({ icon: "success", title: "Berhasil!", text: "Draft dihapus", timer: 1500, showConfirmButton: false })
  }

  const handleViewDetail = (p: Payroll) => {
    fetchPayrollDetail(p.id)
    setShowDetail(true)
  }

  const statusBadge = (s: PayrollStatus) => {
    const map: Record<PayrollStatus, [string, "default" | "green" | "red"]> = { draft: ["Draft", "default"], paid: ["Dibayar", "green"], cancelled: ["Batal", "red"] }
    const [label, variant] = map[s] || [s, "default"]
    return <Badge variant={variant}>{label}</Badge>
  }

  const hasDrafts = payrolls?.data?.some((p) => p.status === "draft")

  const handleExport = () => {
    if (!payrolls?.data?.length) return
    const headers = ["Karyawan", "Departemen", "Jabatan", "Gaji Pokok", "Tunjangan", "Lembur", "BPJS (Karyawan)", "PPh 21", "Potongan Lain", "Take Home Pay", "Status"]
    const csvData = payrolls.data.map((p) => {
      const totalBpjsEmp = Number(p.bpjs_kes_employee || 0) + Number(p.bpjs_jht_employee || 0) + Number(p.bpjs_jp_employee || 0)
      const otherDeductions = Number(p.deductions || 0) - totalBpjsEmp - Number(p.pph21 || 0)
      return [
        p.employee?.full_name || "-",
        p.employee?.department?.name || "-",
        p.employee?.position?.name || "-",
        p.basic_salary,
        p.allowances,
        p.overtime,
        totalBpjsEmp,
        p.pph21,
        otherDeductions,
        p.net_salary,
        p.status
      ].map(v => `"${v}"`).join(",")
    })
    
    const csvContent = [headers.join(","), ...csvData].join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `payroll_periode_${period}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Payroll</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <input type="month" value={period} onChange={(e) => setPeriod(e.target.value)}
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" />
          
          <Button variant="secondary" onClick={handleExport} icon={<svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>}>
            Export CSV
          </Button>

          {can("manage-payroll") && (
            <>
              <Button variant="success" onClick={handleGenerate} loading={generating}>Generate Payroll</Button>
              {hasDrafts && <Button variant="primary" onClick={handlePayAll}>Bayar Semua</Button>}
            </>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12"><p className="text-gray-500 dark:text-gray-400">Memuat...</p></div>
      ) : payrolls?.data?.length === 0 ? (
        <EmptyState title="Belum ada data payroll" description="Klik 'Generate Payroll' untuk membuat payroll" />
      ) : (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Karyawan</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Gaji Pokok</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden md:table-cell">Tunjangan</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden lg:table-cell">BPJS</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400 hidden lg:table-cell">PPh 21</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Netto</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-gray-900 dark:divide-gray-700 dark:text-gray-300">
                  {payrolls.data.map((p) => {
                    const totalBpjsEmp = Number(p.bpjs_kes_employee || 0) + Number(p.bpjs_jht_employee || 0) + Number(p.bpjs_jp_employee || 0)
                    return (
                      <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-4 py-3 whitespace-nowrap">{p.employee?.full_name || "-"}</td>
                        <td className="px-4 py-3 text-right">{formatRupiah(p.basic_salary)}</td>
                        <td className="px-4 py-3 text-right hidden md:table-cell text-green-600 dark:text-green-400">+{formatRupiah(p.allowances)}</td>
                        <td className="px-4 py-3 text-right hidden lg:table-cell text-red-600 dark:text-red-400">-{formatRupiah(totalBpjsEmp)}</td>
                        <td className="px-4 py-3 text-right hidden lg:table-cell text-red-600 dark:text-red-400">-{formatRupiah(p.pph21)}</td>
                        <td className="px-4 py-3 text-right font-semibold">{formatRupiah(p.net_salary)}</td>
                        <td className="px-4 py-3">{statusBadge(p.status)}</td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => handleViewDetail(p)} className="text-blue-600 dark:text-blue-400 hover:text-blue-800 text-xs font-medium">Detail</button>
                            {can("manage-payroll") && p.status === "draft" && (
                              <>
                                <button onClick={() => handlePay(p)} className="text-green-600 dark:text-green-400 hover:text-green-800 text-xs font-medium">Bayar</button>
                                <button onClick={() => handleDeleteDraft(p)} className="text-red-600 dark:text-red-400 hover:text-red-800 text-xs font-medium">Hapus</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination meta={payrolls.meta} page={page} onPageChange={setPage} />
        </>
      )}

      {/* Detail Slip Gaji Modal */}
      <Modal isOpen={showDetail} onClose={() => { setShowDetail(false); clearSelected() }} title="Detail Slip Gaji" size="lg">
        {selectedPayroll ? (
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1">{selectedPayroll.employee?.full_name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {selectedPayroll.employee?.department?.name} • {selectedPayroll.employee?.position?.name} • Periode: {selectedPayroll.period}
              </p>
              <p className="text-xs text-gray-400 mt-1">PTKP: {selectedPayroll.tax_status}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Pendapatan */}
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-green-700 dark:text-green-400 mb-3">📈 Pendapatan</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">Gaji Pokok</span><span className="font-medium text-gray-800 dark:text-gray-200">{formatRupiah(selectedPayroll.basic_salary)}</span></div>
                  {(selectedPayroll.allowances_detail || []).map((item, i) => (
                    <div key={i} className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">{item.name}</span><span className="text-green-600 dark:text-green-400">+{formatRupiah(item.amount)}</span></div>
                  ))}
                  {selectedPayroll.overtime > 0 && <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">Lembur</span><span className="text-green-600 dark:text-green-400">+{formatRupiah(selectedPayroll.overtime)}</span></div>}
                  <div className="border-t border-green-200 dark:border-green-800 pt-2 flex justify-between font-semibold"><span>Total Pendapatan</span><span>{formatRupiah(selectedPayroll.gross_salary)}</span></div>
                </div>
              </div>

              {/* Potongan */}
              <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-3">📉 Potongan</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">BPJS Kesehatan</span><span className="text-red-600 dark:text-red-400">-{formatRupiah(selectedPayroll.bpjs_kes_employee)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">BPJS JHT</span><span className="text-red-600 dark:text-red-400">-{formatRupiah(selectedPayroll.bpjs_jht_employee)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">BPJS JP</span><span className="text-red-600 dark:text-red-400">-{formatRupiah(selectedPayroll.bpjs_jp_employee)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">PPh 21</span><span className="text-red-600 dark:text-red-400">-{formatRupiah(selectedPayroll.pph21)}</span></div>
                  {(selectedPayroll.deductions_detail || []).map((item, i) => (
                    <div key={i} className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">{item.name}</span><span className="text-red-600 dark:text-red-400">-{formatRupiah(item.amount)}</span></div>
                  ))}
                  <div className="border-t border-red-200 dark:border-red-800 pt-2 flex justify-between font-semibold"><span>Total Potongan</span><span>-{formatRupiah(selectedPayroll.deductions)}</span></div>
                </div>
              </div>
            </div>

            {/* BPJS Company portion info */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-blue-700 dark:text-blue-400 mb-2">🏢 Ditanggung Perusahaan</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">BPJS Kes</span><span>{formatRupiah(selectedPayroll.bpjs_kes_company)}</span></div>
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">BPJS JHT</span><span>{formatRupiah(selectedPayroll.bpjs_jht_company)}</span></div>
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">BPJS JP</span><span>{formatRupiah(selectedPayroll.bpjs_jp_company)}</span></div>
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">JKK + JKM</span><span>{formatRupiah(Number(selectedPayroll.bpjs_jkk || 0) + Number(selectedPayroll.bpjs_jkm || 0))}</span></div>
              </div>
            </div>

            {/* Net Salary */}
            <div className="bg-blue-600 rounded-lg p-4 text-white">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold">Take Home Pay</span>
                <span className="text-2xl font-bold tabular-nums">{formatRupiah(selectedPayroll.net_salary)}</span>
              </div>
            </div>
            {/* Actions */}
            <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-800">
              <Button
                variant="primary"
                onClick={async () => {
                  const btn = document.getElementById('btn-download-pdf')
                  if (btn) btn.textContent = 'Mendownload...'
                  const ok = await usePayrollStore.getState().downloadPdf(selectedPayroll.id, selectedPayroll.period, selectedPayroll.employee?.full_name || 'Karyawan')
                  if (btn) btn.textContent = 'Download PDF'
                  if (!ok) Swal.fire({ icon: "error", title: "Gagal", text: "Gagal mengunduh PDF slip gaji" })
                }}
                id="btn-download-pdf"
              >
                Download PDF
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8"><p className="text-gray-500">Memuat detail...</p></div>
        )}
      </Modal>
    </div>
  )
}
