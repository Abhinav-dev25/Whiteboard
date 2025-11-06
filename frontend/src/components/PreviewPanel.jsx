import React from 'react'

export default function PreviewPanel({preview,setPreview,slides,setSlides,updatePreviewEdits}){
  const current = 0
  function save(){
    updatePreviewEdits()
  }
  return (
    <div>
      <div style={{fontWeight:600}}>Preview</div>
      <div style={{marginTop:8}}>
        <div>Recognized Text</div>
        <textarea rows={6} style={{width:'100%'}} value={preview.text||''} onChange={e=>setPreview({...preview,text:e.target.value})}></textarea>
      </div>
      <div style={{marginTop:8}}>
        <div>Caption</div>
        <textarea rows={3} style={{width:'100%'}} value={preview.caption||''} onChange={e=>setPreview({...preview,caption:e.target.value})}></textarea>
      </div>
      <div style={{marginTop:8}}>
        <div>Summary</div>
        <textarea rows={3} style={{width:'100%'}} value={preview.summary||''} onChange={e=>setPreview({...preview,summary:e.target.value})}></textarea>
      </div>
      <div style={{marginTop:8,display:'flex',gap:8}}>
        <button className="btn small" onClick={save}>Save</button>
      </div>
    </div>
  )
}
