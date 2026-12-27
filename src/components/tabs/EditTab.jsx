import { useState } from 'react'
import { Edit3 } from 'lucide-react'
import { saveAs } from 'file-saver'
import { apiUrl } from '../../api'

function EditTab() {
  const [editFile, setEditFile] = useState(null)
  const [editPrompt, setEditPrompt] = useState('')
  const [editLang, setEditLang] = useState('English')
  const [isEditing, setIsEditing] = useState(false)

  const handleEditDoc = async (e) => {
    e.preventDefault()
    if (!editFile || !editPrompt) return alert("Please upload a file and provide instructions.")
    setIsEditing(true)

    const formData = new FormData()
    formData.append("file", editFile)
    formData.append("language", editLang)
    formData.append("prompt_text", editPrompt)

    try {
      const response = await fetch(apiUrl('/api/edit-doc'), { method: 'POST', body: formData })
      if (!response.ok) { alert("Error: " + await response.text()); setIsEditing(false); return; }
      const blob = await response.blob()
      saveAs(blob, `Edited_${editFile.name}`)
      setIsEditing(false)
    } catch (error) {
      alert("Failed to edit document: " + error.message)
      setIsEditing(false)
    }
  }

  return (
    <div>
      <div className="tab-header">
        <h1 className="tab-title"><Edit3 size={32} /> تعديل مقال</h1>
        <p className="tab-subtitle">ارفعي ملف Word واكتبي التعليمات لتعديله.</p>
      </div>

      <div className="card">
        <form onSubmit={handleEditDoc} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input type="file" accept=".docx" onChange={(e) => setEditFile(e.target.files[0])} className="input-field" />
          <textarea
            placeholder="اكتبي التعديلات..."
            value={editPrompt}
            onChange={(e) => setEditPrompt(e.target.value)}
            className="input-field"
            style={{ height: '120px', fontFamily: 'Cairo, sans-serif' }}
          />
          <select className="select-field" value={editLang} onChange={(e) => setEditLang(e.target.value)}>
            <option value="English">English</option>
            <option value="Arabic">العربية</option>
            <option value="French">Français</option>
          </select>
          <button type="submit" disabled={isEditing} className="btn btn-primary">
            {isEditing ? 'جاري التعديل...' : 'إرسال التعديلات'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default EditTab