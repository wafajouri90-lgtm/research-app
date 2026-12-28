import { useState, useEffect } from 'react'
import './App.css'
import { apiUrl } from './api'
import Sidebar from './components/Sidebar'
import HomeTab from './components/tabs/HomeTab'
import ResearchTab from './components/tabs/ResearchTab'
import ResultsTab from './components/tabs/ResultsTab'
import DownloadTab from './components/tabs/DownloadTab'
import EditTab from './components/tabs/EditTab'
import CastTab from './components/tabs/CastTab'
import TranslateTab from './components/TranslateTab'

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [serverMessage, setServerMessage] = useState('جاري الاتصال...')

  // ─── حالة البحث (مشتركة) ───
  const [researchTitle, setResearchTitle] = useState('')
  const [fullResearch, setFullResearch] = useState('')
  const [chartData, setChartData] = useState([])
  const [statsSummary, setStatsSummary] = useState('')
  const [predictiveModel, setPredictiveModel] = useState('')
  const [literature, setLiterature] = useState([])
  const [descriptiveStats, setDescriptiveStats] = useState(null)
  const [regressionTable, setRegressionTable] = useState([])
  const [diagnosticTests, setDiagnosticTests] = useState(null)
  const [semResults, setSemResults] = useState(null)
  const [studyType, setStudyType] = useState('auto')
  const [studyMeta, setStudyMeta] = useState({})

  useEffect(() => {
    fetch(apiUrl('/'))
      .then(res => res.json())
      .then(data => setServerMessage(data.message))
      .catch(() => setServerMessage('فشل الاتصال بالخادم.'))
  }, [])

  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeTab onNavigate={setActiveTab} hasResults={!!fullResearch} />
      case 'research':
        return (
          <ResearchTab
            researchTitle={researchTitle} setResearchTitle={setResearchTitle}
            studyType={studyType} setStudyType={setStudyType}
            setFullResearch={setFullResearch}
            setChartData={setChartData}
            setStatsSummary={setStatsSummary}
            setPredictiveModel={setPredictiveModel}
            setLiterature={setLiterature}
            setDescriptiveStats={setDescriptiveStats}
            setRegressionTable={setRegressionTable}
            setDiagnosticTests={setDiagnosticTests}
            setSemResults={setSemResults}
            setStudyMeta={setStudyMeta}
            onNavigate={setActiveTab}
          />
        )
      case 'results':
        return (
          <ResultsTab
            fullResearch={fullResearch}
            chartData={chartData}
            descriptiveStats={descriptiveStats}
            regressionTable={regressionTable}
            diagnosticTests={diagnosticTests}
            statsSummary={statsSummary}
            predictiveModel={predictiveModel}
            onNavigate={setActiveTab}
          />
        )
      case 'download':
        return (
          <DownloadTab
            researchTitle={researchTitle}
            fullResearch={fullResearch}
            chartData={chartData}
            statsSummary={statsSummary}
            predictiveModel={predictiveModel}
            descriptiveStats={descriptiveStats}
            regressionTable={regressionTable}
            diagnosticTests={diagnosticTests}
            semResults={semResults}
            studyMeta={studyMeta}
          />
        )
      case 'edit':
        return <EditTab />
      case 'cast':
        return <CastTab />
      case 'translate':
        return <TranslateTab />
      default:
        return <HomeTab onNavigate={setActiveTab} hasResults={!!fullResearch} />
    }
  }

  return (
    <div className="app-container">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        serverMessage={serverMessage}
        hasResults={!!fullResearch}
      />
      <main className="main-content">
        {renderTab()}
      </main>
    </div>
  )
}

export default App