import { Home, FileSearch, BarChart3, Sparkles } from 'lucide-react'

function HomeTab({ onNavigate, hasResults }) {
  return (
    <div>
      <div className="tab-header">
        <h1 className="tab-title"><Home size={32} /> مرحباً بك</h1>
        <p className="tab-subtitle">نظام ذكي لتوليد أوراق بحثية أكاديمية كاملة مع جداول ورسومات.</p>
      </div>

      <div className="card" style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: 'white', border: 'none' }}>
        <h2 className="card-title" style={{ color: 'white' }}><Sparkles size={24} /> ابدأ رحلتك البحثية</h2>
        <p style={{ marginBottom: '20px', opacity: 0.95, lineHeight: 1.8 }}>
          أدخلي عنوان البحث، وسيقوم النظام بتحليل البيانات وكتابة ورقة بحثية كاملة.
        </p>
        <button className="btn btn-secondary" onClick={() => onNavigate('research')} style={{ background: 'white', color: '#4f46e5' }}>
          <FileSearch size={20} /> ابدأ بحثاً جديداً
        </button>
      </div>

      <div className="card">
        <h2 className="card-title">📋 الميزات</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginTop: '16px' }}>
          <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '12px' }}>
            <FileSearch size={24} color="#4f46e5" />
            <h3 style={{ marginTop: '12px', fontSize: '16px' }}>توليد تلقائي</h3>
            <p style={{ color: '#6b7280', fontSize: '13px', marginTop: '8px' }}>ورقة بحثية كاملة بالإنجليزية</p>
          </div>
          <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '12px' }}>
            <BarChart3 size={24} color="#4f46e5" />
            <h3 style={{ marginTop: '12px', fontSize: '16px' }}>تحليل إحصائي</h3>
            <p style={{ color: '#6b7280', fontSize: '13px', marginTop: '8px' }}>OLS, PLS-SEM, اختبارات تشخيصية</p>
          </div>
          <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '12px' }}>
            <Sparkles size={24} color="#4f46e5" />
            <h3 style={{ marginTop: '12px', fontSize: '16px' }}>رسومات متقدمة</h3>
            <p style={{ color: '#6b7280', fontSize: '13px', marginTop: '8px' }}>2D, 3D, 4D مع تصدير Word</p>
          </div>
        </div>
      </div>

      {hasResults && (
        <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
          <h2 className="card-title" style={{ color: '#10b981' }}>✅ لديك نتائج جاهزة</h2>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" onClick={() => onNavigate('results')}>عرض النتائج</button>
            <button className="btn btn-secondary" onClick={() => onNavigate('download')}>تحميل Word</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default HomeTab