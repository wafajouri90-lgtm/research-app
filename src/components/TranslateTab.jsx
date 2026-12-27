import React, { useState } from 'react';
import { apiUrl } from '../api';

export default function TranslateTab() {
  const [file, setFile] = useState(null);
  const [targetLang, setTargetLang] = useState('Arabic');
  const [loading, setLoading] = useState(false);
  const [translatedBlob, setTranslatedBlob] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleTranslate = async () => {
    if (!file) return alert("الرجاء اختيار ملف Word أولاً");
    setLoading(true);
    setErrorMsg('');
    setTranslatedBlob(null);
    
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_language", targetLang);
    
    try {
      const response = await fetch(apiUrl('/api/translate-doc'), {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }
      
      const blob = await response.blob();
      setTranslatedBlob(blob);
    } catch (error) {
      setErrorMsg("حدث خطأ أثناء الترجمة: " + error.message);
    }
    setLoading(false);
  };

  const handleDownload = () => {
    if (!translatedBlob) return;
    const url = window.URL.createObjectURL(translatedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Translated_${file.name}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div id="translate-section" className="card" style={{ padding: '20px', direction: 'rtl', fontFamily: 'Arial', textAlign: 'right', marginTop: '20px', border: '2px solid #007bff' }}>
      <h2 style={{ marginBottom: '20px', color: '#007bff' }}>وحدة الترجمة الأكاديمية (مع الحفاظ على القالب)</h2>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>1. اختاري ملف Word (.docx) للترجمة:</label>
        <input 
          type="file" 
          accept=".docx" 
          onChange={(e) => setFile(e.target.files[0])} 
          style={{ padding: '10px', width: '100%', border: '1px solid #ccc', borderRadius: '5px' }} 
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>2. اختاري لغة الترجمة:</label>
        <select 
          value={targetLang} 
          onChange={(e) => setTargetLang(e.target.value)} 
          style={{ padding: '10px', width: '100%', border: '1px solid #ccc', borderRadius: '5px' }}
        >
          <option value="Arabic">العربية</option>
          <option value="English">الإنجليزية</option>
          <option value="French">الفرنسية</option>
        </select>
      </div>

      <button 
        onClick={handleTranslate} 
        disabled={loading || !file} 
        className="btn btn-primary"
        style={{ width: '100%', marginBottom: '15px', fontSize: '16px', padding: '12px' }}
      >
        {loading ? 'جاري الترجمة (قد يستغرق دقيقة)...' : 'ترجم الملف الآن'}
      </button>

      {errorMsg && (
        <div style={{ color: 'red', marginTop: '10px', padding: '10px', backgroundColor: '#ffe6e6', borderRadius: '5px' }}>
          {errorMsg}
        </div>
      )}

      {translatedBlob && (
        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e6ffe6', border: '1px solid #28a745', borderRadius: '5px', textAlign: 'center' }}>
          <p style={{ color: '#28a745', fontWeight: 'bold', marginBottom: '10px' }}>✅ تمت الترجمة بنجاح!</p>
          <button 
            onClick={handleDownload} 
            className="btn btn-success"
            style={{ fontSize: '16px', padding: '10px 20px' }}
          >
            تحميل الملف المترجم (Word)
          </button>
        </div>
      )}
    </div>
  );
}