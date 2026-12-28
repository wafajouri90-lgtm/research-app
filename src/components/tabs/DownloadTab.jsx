import { Download, CheckCircle } from 'lucide-react'
import { saveAs } from 'file-saver'
import { apiUrl } from '../../api'

function DownloadTab({
  researchTitle, fullResearch, chartData, statsSummary,
  predictiveModel, descriptiveStats, regressionTable,
  diagnosticTests, semResults, studyMeta
}) {
  // ═══════════════════════════════════════════════════════════
  // handleDownload — نسخة طبق الأصل من App.jsx الحالي
  // ═══════════════════════════════════════════════════════════
  const handleDownload = async () => {
    try {
      const response = await fetch(apiUrl('/api/download-doc'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sem_results: semResults,
          title: researchTitle,
          full_research: fullResearch,
          chart_data: chartData,
          statistical_summary: statsSummary,
          predictive_model: predictiveModel,
          descriptive_stats: descriptiveStats,
          regression_table: regressionTable,
          diagnostic_tests: diagnosticTests,
          ...(studyMeta || {})
        })
      })

      if (!response.ok) {
        alert("Download failed.")
        return
      }

      const blob = await response.blob()
      saveAs(blob, "Research_Paper.docx")
    } catch (error) {
      alert("Failed to download: " + error.message)
    }
  }

  if (!fullResearch) {
    return (
      <div>
        <div className="tab-header">
          <h1 className="tab-title"><Download size={32} /> تحميل Word</h1>
          <p className="tab-subtitle">لم يتم توليد بحث بعد.</p>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: '#6b7280' }}>اذهبي إلى "بحث جديد" لتوليد بحث أولاً.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="tab-header">
        <h1 className="tab-title"><Download size={32} /> تحميل Word</h1>
        <p className="tab-subtitle">حمّلي الورقة البحثية كملف Word جاهز.</p>
      </div>

      <div className="card">
        <h2 className="card-title"><CheckCircle size={20} color="#10b981" /> جاهز للتحميل</h2>
        <div style={{ marginBottom: '12px' }}><strong>العنوان:</strong> {researchTitle || 'بدون عنوان'}</div>
        <div style={{ marginBottom: '12px', color: '#6b7280' }}><strong>طول النص:</strong> {fullResearch.length.toLocaleString()} حرف</div>
        <div style={{ marginBottom: '12px', color: '#6b7280' }}><strong>الرسومات:</strong> {chartData.length} رسمة</div>
        <div style={{ marginBottom: '24px', color: '#6b7280' }}>
          <strong>الجداول:</strong>{' '}
          {descriptiveStats ? '✅' : '❌'} وصفي،{' '}
          {regressionTable?.length > 0 ? '✅' : '❌'} انحدار،{' '}
          {diagnosticTests ? '✅' : '❌'} تشخيصي
        </div>
        <button onClick={handleDownload} className="btn btn-primary" style={{ width: '100%' }}>
          <Download size={20} /> تحميل Research_Paper.docx
        </button>
      </div>
    </div>
  )
}

export default DownloadTab