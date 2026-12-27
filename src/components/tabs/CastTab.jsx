import { useState } from 'react'
import { FileStack, RefreshCw } from 'lucide-react'
import { saveAs } from 'file-saver'
import mammoth from 'mammoth'
import { apiUrl } from '../../api'

function CastTab() {
  const [articleFile, setArticleFile] = useState(null)
  const [templateFile, setTemplateFile] = useState(null)
  const [isCasting, setIsCasting] = useState(false)

  const handleSmartCasting = async (e) => {
    e.preventDefault()
    if (!articleFile || !templateFile) return alert("الرجاء رفع المقال والقالب.")
    setIsCasting(true)

    try {
      const formData = new FormData()
      formData.append("article", articleFile)
      formData.append("template", templateFile)

      const response = await fetch(apiUrl('/api/cast-template'), {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "حدث خطأ في الخادم")
      }

      const blob = await response.blob()
      saveAs(blob, "Casted_Research.docx")
    } catch (error) {
      console.error("خطأ في الصب:", error)
      alert("حدث خطأ: " + error.message)
    }
    setIsCasting(false)
  }

  return (
    <div>
      <div className="tab-header">
        <h1 className="tab-title"><FileStack size={32} /> صب قالب</h1>
        <p className="tab-subtitle">ارفعي المقال والقالب لدمجهما مع الحفاظ على شعار المجلة.</p>
      </div>

      <div className="card">
        <form onSubmit={handleSmartCasting} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>1. ملف البحث (Word):</label>
            <input type="file" accept=".docx" onChange={(e) => setArticleFile(e.target.files[0])} className="input-field" />
          </div>
          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>2. قالب المجلة (Word):</label>
            <input type="file" accept=".docx" onChange={(e) => setTemplateFile(e.target.files[0])} className="input-field" />
          </div>
          <button type="submit" disabled={isCasting} className="btn btn-success" style={{ padding: '16px', fontSize: '16px' }}>
            {isCasting ? <RefreshCw className="animate-spin" /> : <FileStack />}
            {isCasting ? 'جاري الصب...' : 'صب في القالب وتحميل'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CastTab