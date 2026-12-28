import { useState } from 'react'
import { FileSearch, RefreshCw, Globe } from 'lucide-react'
import { apiUrl } from '../../api'

function ResearchTab({
  researchTitle, setResearchTitle,
  studyType, setStudyType,
  setFullResearch, setChartData, setStatsSummary, setPredictiveModel,
  setLiterature, setDescriptiveStats, setRegressionTable,
  setDiagnosticTests, setSemResults, setStudyMeta,
  onNavigate
}) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async () => {
    if (!researchTitle) {
      setError('أدخلي عنوان البحث أولاً')
      return
    }
    setIsGenerating(true)
    setError('')
    setFullResearch('جاري توليد البحث... ⏳')
    setChartData([]); setStatsSummary(''); setPredictiveModel(''); setLiterature([])
    setDescriptiveStats(null); setRegressionTable([]); setDiagnosticTests(null); setSemResults(null)
    if (setStudyMeta) setStudyMeta({})

    try {
      const response = await fetch(apiUrl('/api/generate-problem'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: researchTitle, study_type: studyType })
      })

      if (!response.ok) {
        const errorText = await response.text()
        setError(`Server Error (${response.status}): ${errorText}`)
        setFullResearch('')
        setIsGenerating(false)
        return
      }

      const data = await response.json()

      if (data.full_research) {
        setFullResearch(data.full_research)
        setChartData(data.chart_data || [])
        setStatsSummary(data.statistical_summary || '')
        setPredictiveModel(data.predictive_model || '')
        setLiterature(data.literature || [])
        setDescriptiveStats(data.descriptive_stats || null)
        setRegressionTable(data.regression_table || [])
        setDiagnosticTests(data.diagnostic_tests || null)
        setSemResults(data.sem_results || null)
        if (setStudyMeta) setStudyMeta({ study_type: data.study_type, data_source: data.data_source, pls_results: data.pls_results || null })
        onNavigate('results')
      } else if (data.error) {
        setError(data.error)
        setFullResearch('')
      }
    } catch (err) {
      setError('فشل الاتصال: ' + err.message)
      setFullResearch('')
    }
    setIsGenerating(false)
  }

  return (
    <div>
      <div className="tab-header">
        <h1 className="tab-title"><FileSearch size={32} /> بحث جديد</h1>
        <p className="tab-subtitle">أدخلي عنوان البحث واختاري نوع الدراسة.</p>
      </div>

      <div className="card">
        <div className="input-group">
          <input
            type="text"
            className="input-field"
            placeholder="Example: Impact of Inflation on Exchange Rate"
            value={researchTitle}
            onChange={e => setResearchTitle(e.target.value)}
            disabled={isGenerating}
          />
          <select
            className="select-field"
            value={studyType}
            onChange={e => setStudyType(e.target.value)}
            disabled={isGenerating}
          >
            <option value="auto">🤖 تلقائي</option>
            <option value="survey">📋 استبيان</option>
            <option value="panel">📊 بانل</option>
            <option value="time_series">📈 سلسلة زمنية</option>
            <option value="imf_panel">🏦 صندوق النقد</option>
          </select>
          <button onClick={handleGenerate} disabled={isGenerating} className="btn btn-primary">
            {isGenerating ? <RefreshCw className="animate-spin" size={20} /> : <Globe size={20} />}
            {isGenerating ? 'جاري التوليد...' : 'توليد البحث'}
          </button>
        </div>

        {error && (
          <div style={{ marginTop: '16px', padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#b91c1c' }}>
            ⚠️ {error}
          </div>
        )}
      </div>

      {isGenerating && (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <RefreshCw className="animate-spin" size={48} style={{ margin: '0 auto 16px', color: '#4f46e5' }} />
          <h3 style={{ color: '#4f46e5' }}>جاري توليد البحث...</h3>
          <p style={{ color: '#6b7280', marginTop: '8px' }}>قد يستغرق 30-90 ثانية</p>
        </div>
      )}
    </div>
  )
}

export default ResearchTab