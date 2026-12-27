import { BarChart3, Table } from 'lucide-react'

function ResultsTab({
  fullResearch, chartData, descriptiveStats, regressionTable,
  diagnosticTests, statsSummary, predictiveModel, onNavigate
}) {
  if (!fullResearch) {
    return (
      <div>
        <div className="tab-header">
          <h1 className="tab-title"><BarChart3 size={32} /> النتائج</h1>
          <p className="tab-subtitle">لم يتم توليد أي بحث بعد.</p>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: '#6b7280', marginBottom: '16px' }}>اذهبي إلى "بحث جديد" لبدء أول بحث.</p>
          <button className="btn btn-primary" onClick={() => onNavigate('research')}>ابدأ بحثاً</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="tab-header">
        <h1 className="tab-title"><BarChart3 size={32} /> النتائج</h1>
        <p className="tab-subtitle">مراجعة الورقة البحثية، الجداول، والرسومات.</p>
      </div>

      {statsSummary && (
        <div className="card" style={{ background: '#f0f9ff', borderLeft: '4px solid #0ea5e9' }}>
          <h2 className="card-title">📊 الإحصاءات</h2>
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '13px' }}>{statsSummary}</pre>
          {predictiveModel && (
            <>
              <h3 style={{ marginTop: '16px', fontSize: '15px' }}>نموذج التنبؤ:</h3>
              <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '13px', background: 'white', padding: '12px', borderRadius: '8px', marginTop: '8px' }}>{predictiveModel}</pre>
            </>
          )}
        </div>
      )}

      {chartData && chartData.length > 0 && (
        <div className="card">
          <h2 className="card-title"><BarChart3 size={20} /> الرسومات ({chartData.length})</h2>
          <div className="charts-grid">
            {chartData.map((chart, i) => (
              <div key={i} className="chart-item">
                <div className="chart-item-title">{chart.title || `Chart ${i + 1}`}</div>
                {chart.image && <img src={`data:image/png;base64,${chart.image}`} alt={chart.title || `Chart ${i + 1}`} />}
              </div>
            ))}
          </div>
        </div>
      )}

      {descriptiveStats && descriptiveStats.variables && (
        <div className="card">
          <h2 className="card-title"><Table size={20} /> Table 1: Descriptive Statistics</h2>
          <table className="data-table">
            <thead><tr><th>Statistic</th>{descriptiveStats.variables.map(v => <th key={v}>{v}</th>)}</tr></thead>
            <tbody>
              {["mean", "median", "std", "min", "max", "skewness", "kurtosis"].map(k => (
                <tr key={k}><td>{k}</td>{(descriptiveStats[k] || []).map((v, i) => <td key={i}>{v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {regressionTable && regressionTable.length > 0 && (
        <div className="card">
          <h2 className="card-title"><Table size={20} /> Table 2: Regression Coefficients</h2>
          <table className="data-table">
            <thead><tr><th>Variable</th><th>Coefficient</th><th>Std. Error</th><th>t-stat</th><th>p-value</th></tr></thead>
            <tbody>
              {regressionTable.map((r, i) => (
                <tr key={i}><td>{r.variable}</td><td>{r.coefficient}</td><td>{r.std_error}</td><td>{r.t_statistic}</td><td>{r.p_value}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {diagnosticTests && (
        <div className="card">
          <h2 className="card-title"><Table size={20} /> Table 3: Diagnostic Tests</h2>
          <table className="data-table">
            <thead><tr><th>Test</th><th>Value / p-value</th></tr></thead>
            <tbody>
              {Object.entries(diagnosticTests).map(([k, v]) => (
                <tr key={k}><td>{k.replace(/_/g, ' ')}</td><td>{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <h2 className="card-title">📄 نص البحث</h2>
        <div className="research-text">{fullResearch}</div>
      </div>
    </div>
  )
}

export default ResultsTab