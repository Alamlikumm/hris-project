<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Payslip - {{ $payroll->employee->full_name }}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 12px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { margin: 0; font-size: 24px; color: #1a202c; }
        .header p { margin: 5px 0 0; color: #718096; }
        .details-table { width: 100%; margin-bottom: 30px; }
        .details-table td { padding: 5px; }
        .details-table td:nth-child(odd) { font-weight: bold; width: 20%; }
        .details-table td:nth-child(even) { width: 30%; }
        
        .section-title { font-size: 14px; font-weight: bold; background: #edf2f7; padding: 8px; margin-bottom: 10px; border-radius: 4px; border-left: 4px solid #4299e1; }
        .money-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .money-table th { text-align: left; padding: 8px; border-bottom: 1px solid #cbd5e0; color: #4a5568; }
        .money-table td { padding: 8px; border-bottom: 1px solid #e2e8f0; }
        .money-table .amount { text-align: right; }
        .money-table .total-row td { font-weight: bold; border-top: 2px solid #cbd5e0; background-color: #f7fafc; }
        
        .net-pay { text-align: right; margin-top: 30px; padding: 15px; background: #ebf4ff; border: 1px solid #bee3f8; border-radius: 6px; }
        .net-pay h2 { margin: 0; font-size: 16px; color: #2b6cb0; }
        .net-pay .amount { font-size: 24px; font-weight: bold; color: #1a365d; margin-top: 5px; }
        
        .footer { text-align: center; margin-top: 50px; font-size: 10px; color: #a0aec0; border-top: 1px solid #e2e8f0; padding-top: 10px; }
    </style>
</head>
<body>

    <div class="header">
        <h1>HRIS Dido's Company</h1>
        <p>Slip Gaji Karyawan - Periode {{ Carbon\Carbon::parse($payroll->period . '-01')->translatedFormat('F Y') }}</p>
    </div>

    <table class="details-table">
        <tr>
            <td>ID Karyawan</td>
            <td>{{ $payroll->employee->employee_id }}</td>
            <td>Departemen</td>
            <td>{{ $payroll->employee->department->name ?? '-' }}</td>
        </tr>
        <tr>
            <td>Nama</td>
            <td>{{ $payroll->employee->full_name }}</td>
            <td>Jabatan</td>
            <td>{{ $payroll->employee->position->name ?? '-' }}</td>
        </tr>
        <tr>
            <td>Status Pajak</td>
            <td>{{ $payroll->tax_status }}</td>
            <td>Tanggal Cetak</td>
            <td>{{ now()->format('d M Y') }}</td>
        </tr>
    </table>

    <div style="width: 48%; float: left;">
        <div class="section-title">Pendapatan</div>
        <table class="money-table">
            <tr>
                <td>Gaji Pokok</td>
                <td class="amount">{{ number_format($payroll->basic_salary, 0, ',', '.') }}</td>
            </tr>
            @foreach($payroll->allowances_detail as $allowance)
            <tr>
                <td>{{ $allowance['name'] }}</td>
                <td class="amount">{{ number_format($allowance['amount'], 0, ',', '.') }}</td>
            </tr>
            @endforeach
            @if($payroll->overtime > 0)
            <tr>
                <td>Lembur</td>
                <td class="amount">{{ number_format($payroll->overtime, 0, ',', '.') }}</td>
            </tr>
            @endif
            <tr class="total-row">
                <td>Total Pendapatan</td>
                <td class="amount">{{ number_format($payroll->gross_salary, 0, ',', '.') }}</td>
            </tr>
        </table>
    </div>

    <div style="width: 48%; float: right;">
        <div class="section-title" style="border-left-color: #f56565;">Potongan</div>
        <table class="money-table">
            <tr>
                <td>BPJS Kesehatan (1%)</td>
                <td class="amount">{{ number_format($payroll->bpjs_kes_employee, 0, ',', '.') }}</td>
            </tr>
            <tr>
                <td>BPJS Ketenagakerjaan JHT (2%)</td>
                <td class="amount">{{ number_format($payroll->bpjs_jht_employee, 0, ',', '.') }}</td>
            </tr>
            <tr>
                <td>BPJS Pensiun (1%)</td>
                <td class="amount">{{ number_format($payroll->bpjs_jp_employee, 0, ',', '.') }}</td>
            </tr>
            <tr>
                <td>Pajak PPh 21</td>
                <td class="amount">{{ number_format($payroll->pph21, 0, ',', '.') }}</td>
            </tr>
            @foreach($payroll->deductions_detail as $deduction)
            <tr>
                <td>{{ $deduction['name'] }}</td>
                <td class="amount">{{ number_format($deduction['amount'], 0, ',', '.') }}</td>
            </tr>
            @endforeach
            <tr class="total-row">
                <td>Total Potongan</td>
                <td class="amount">{{ number_format($payroll->deductions, 0, ',', '.') }}</td>
            </tr>
        </table>
    </div>
    
    <div style="clear: both;"></div>

    <div class="net-pay">
        <h2>Take Home Pay (Pendapatan Bersih)</h2>
        <div class="amount">Rp {{ number_format($payroll->net_salary, 0, ',', '.') }}</div>
    </div>

    <div class="footer">
        <p>Dokumen ini dihasilkan secara otomatis oleh sistem HRIS dan sah tanpa tanda tangan.</p>
    </div>

</body>
</html>
