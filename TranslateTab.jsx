import React, { useState } from 'react';

export default function TranslateTab() {
  const [text, setText] = useState('');
  const [targetLang, setTargetLang] = useState('Arabic');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTranslate = async () => {
    if (!text.trim()) return alert("الرجاء إدخال نص للترجمة");
    setLoading(true);
    setResult('');
    
    try {
      const response = await fetch('http://127.0.0.1:8080/api/translate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text, target_language: targetLang })
      });
      
      const data = await response.json();
      if (data.translated_text) {
        setResult(data.translated_text);
      } else if (data.error) {
        setResult("خطأ: " + data.error);
      }
    } catch (error) {
      setResult("حدث خطأ في الاتصال بالخادم. تأكدي من تشغيل الباك اند.");
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '20px', direction: 'rtl', fontFamily: 'Arial', textAlign: 'right' }}>
      <h2 style={{ marginBottom: '20px', color: '#333' }}>وحدة الترجمة الأكاديمية</h2>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>النص المراد ترجمته:</label>
        <textarea 
          value={text} 
          onChange={(e) => setText(e.target.value)}
          rows="5" 
          style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '16px' }}
          placeholder="الصقي النص هنا..."
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ marginLeft: '10px', fontWeight: 'bold' }}>اللغة الهدف:</label>
        <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)} style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ccc' }}>
          <option value="Arabic">العربية</option>
          <option value="English">الإنجليزية</option>
          <option value="French">الفرنسية</option>
        </select>
      </div>

      <button 
        onClick={handleTranslate} 
        disabled={loading}
        style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer' }}
      >
        {loading ? 'جاري الترجمة...' : 'ترجم الآن'}
      </button>

      {result && (
        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', border: '1px solid #ddd', borderRadius: '5px' }}>
          <h3 style={{ marginTop: 0, color: '#28a745' }}>النتيجة:</h3>
          <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', margin: 0 }}>{result}</p>
        </div>
      )}
    </div>
  );
}