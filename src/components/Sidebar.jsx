import { useState } from 'react'
import { Bot, Home, FileSearch, BarChart3, Download, Edit3, FileStack, Globe, Settings } from 'lucide-react'
import { getApi, setApi } from '../api'

function Sidebar({ activeTab, setActiveTab, serverMessage, hasResults }) {
  const [open, setOpen] = useState(false)
  const [addr, setAddr] = useState(getApi())
  const tabs = [
    { id: 'home', icon: <Home size={20} />, label: 'الرئيسية' },
    { id: 'research', icon: <FileSearch size={20} />, label: 'بحث جديد' },
    { id: 'results', icon: <BarChart3 size={20} />, label: 'النتائج', badge: hasResults },
    { id: 'download', icon: <Download size={20} />, label: 'تحميل Word' },
    { id: 'edit', icon: <Edit3 size={20} />, label: 'تعديل مقال' },
    { id: 'cast', icon: <FileStack size={20} />, label: 'صب قالب' },
    { id: 'translate', icon: <Globe size={20} />, label: 'ترجمة' },
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Bot size={28} />
        <span>الباحث الآلي</span>
      </div>
      <nav className="sidebar-nav">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="nav-icon">{tab.icon}</span>
            <span className="nav-label">{tab.label}</span>
            {tab.badge && <span className="nav-badge">جديد</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="server-status">
          <span className="status-dot"></span>
          <span>{serverMessage}</span>
        </div>
        <button className="nav-item" onClick={() => setOpen(!open)}><span className="nav-icon"><Settings size={18} /></span><span className="nav-label">عنوان الخادم</span></button>
        {open && (
          <div style={{ padding: '8px' }}>
            <input dir="ltr" value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="http://192.168.1.10:8080" style={{ width: '100%', padding: '6px', boxSizing: 'border-box' }} />
            <button className="nav-item" onClick={() => { setApi(addr); window.location.reload() }}>حفظ وإعادة التحميل</button>
          </div>
        )}
      </div>
    </aside>
  )
}

export default Sidebar