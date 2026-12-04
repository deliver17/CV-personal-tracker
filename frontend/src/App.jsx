import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toPng } from 'html-to-image';
import { Engine, DoorClosedCog, ShieldCogCorner, EvCharger, BatteryCharging, LifeBuoy, BookHeart, Upload, Database } from "lucide-react";

export default function App() {
  const [entries, setEntries] = useState([]);
  
  const [form, setForm] = useState({ 
    pt_id: '123', name: 'Jane Doe', age: '', entry_date: '', comments: '',
    ht:'', wt:'', ef:'', hr:'', vo2: '',
    bp:'', crp:'', ldl:'', hdl:'', hba1c:'', apob:'', lpa:'',
    valve_comments:'', struct_comments:'', ecg_comments:'', coronary_comments:'',
    steps:'', exercise:'', sleep:'', category_stress: '', category_smoker: '', 
    medical_comments: '', family_comments: '',
  });

  const smokingOptions = ["Current", "Occasional", "Former", "Never"];
  const stressOptions = ["Low", "Moderate", "High"];

  const fetchEntries = async () => {
    const res = await axios.get('/api/entries');
    setEntries(res.data);
  };

  const pageRef = useRef(null);

  const handleDownloadPng = async () => {

  const target = document.documentElement; // Captures the entire HTML page

  try {
    const dataUrl = await toPng(target, {
      backgroundColor: '#0f172a', // Matches your page background color
      width: target.scrollWidth,
      height: target.scrollHeight,
      style: {
        overflow: 'visible',      // Prevents scrollbars from clipping content
        margin: '0',
      },
      pixelRatio: 2,
      cacheBust: true,
    });

    const link = document.createElement('a');
    const fileName = form.pt_id ? `patient-${form.pt_id}-fullpage.png` : 'clinical-entry-fullpage.png';
    link.download = fileName;
    link.href = dataUrl;
    link.click();
  } catch (err) {
    console.error('Failed to capture full page:', err);
  }
};

const csvInputRef = useRef(null);

const handleCsvUpload = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  // Optional safety prompt before wiping existing database rows
  if (!window.confirm('Uploading this CSV will replace all existing records in the database. Continue?')) {
    e.target.value = '';
    return;
  }

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await axios.post('/api/entries/parse-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    if (res.data?.entry) {
      setForm((prev) => ({
        ...prev,
        ...res.data.entry
      }));
    }

    await fetchEntries();
    alert(res.data?.message || 'Database successfully replaced!');
  } catch (err) {
    console.error('CSV database replace failed:', err);
    alert(err.response?.data?.error || 'Could not replace database with the uploaded CSV file.');
  } finally {
    e.target.value = '';
  }
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('/api/entries', form);
    setForm({ 
              pt_id: '123', 
              name: 'Jane Doe', 
              age: '', 
              entry_date: '', 
              comments: '',

              ht:'',
              wt:'',
              ef:'',
              hr:'',
              vo2: '',

              bp:'',
              crp:'',
              ldl:'',
              hdl:'',
              hba1c:'',
              apob:'',
              lpa:'',

              valve_comments:'',
              struct_comments:'',
              ecg_comments:'',                               
              coronary_comments:'',

              steps:'',
              exercise:'',
              sleep:'',
              category_stress: '', 
              category_smoker: '', 

              medical_comments: '',
              family_comments: '',
              
    });
    fetchEntries();
  };

//   const handleSaveAndExportAllCsv = async (e) => {
//   e.preventDefault();

//   try {
//     // Step 1: Add current form inputs as a new row in data_entry.db
//     await axios.post('/api/entries', form);
//     await fetchEntries();

//     // Step 2: Download the entire SQL database as a CSV file
//     const csvResponse = await axios.get('/api/entries/export/all', {
//       responseType: 'blob'
//     });

//     const url = window.URL.createObjectURL(new Blob([csvResponse.data]));
//     const link = document.createElement('a');
//     const today = new Date().toISOString().split('T')[0];

//     link.href = url;
//     link.setAttribute('download', `all_data_entries_${today}.csv`);
//     document.body.appendChild(link);
//     link.click();
//     link.remove();
//     window.URL.revokeObjectURL(url);

//   } catch (err) {
//     console.error('Save and full CSV export failed:', err);
//     alert(err.response?.data?.error || 'Failed to save entry to database. Please check required fields.');
//   }
// };

  const handleSaveAndExportAllCsv = async (e) => {
    e.preventDefault();

    try {
      // Step 1: Add current form inputs as a new row in data_entry.db
      await axios.post('/api/entries', form);
      await fetchEntries();

      // Step 2: Trigger direct browser download from Flask (avoids blob: security blocks)
      window.location.href = '/api/entries/export/all';

    } catch (err) {
      console.error('Save and full CSV export failed:', err);
      alert(err.response?.data?.error || 'Failed to save entry to database.');
    }
  };

  //rest db on load
//   useEffect(() => {
//   const resetOnLoad = async () => {
//     try {
//       await axios.post('/api/entries/reset');
//       setEntries([]);
//     } catch (err) {
//       console.error('Failed to reset database on load:', err);
//     }
//   };

//   resetOnLoad();
// }, []);

  useEffect(() => {
    fetchEntries();
  }, []);

  const pageBgColor = '#0f172a'; // Change this hex code to test different colors

// 2. Apply it to the full browser viewport:
  useEffect(() => {
    document.body.style.backgroundColor = pageBgColor;
    document.body.style.margin = '0';
  }, []);

    const inputStyle = {
    padding: '0.55rem 0.65rem',
    borderRadius: '6px',
    border: '5px solid #ffffffca',
    fontSize: '0.8rem',
    width: '100%',
    boxSizing: 'border-box',
    color: '#ffffffca'
  };

  const labelSpanStyle = { 
    fontSize: '0.8rem', 
    color: '#ffffffca', 
    fontWeight: '600', 
    display: 'block', 
    marginBottom: '0.25rem' 
  };

  const ColRowStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr 1fr',
  gap: '1.25rem',
  alignItems: 'start'
};

  const ColRowStyle2 = {
  display: 'grid',
  gridTemplateColumns: '0.55fr 0.55fr 0.55fr 1fr',
  gap: '1.25rem',
  alignItems: 'start'
};

  const ButtonStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: '1.0rem',
  alignItems: 'center',
  gap: '0.85rem',
};


const cardStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.85rem',
  border: '3px solid #ffffffca',
  backgroundColor: '#32536c42',
  padding: '1.25rem',
  borderRadius: '8px'
};

const inlinePairStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '0.85rem'
};

const inlineQuadStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr 1fr',
  gap: '0.85rem'
};

const cardHeaderStyle = {
  fontSize: '1rem',
  fontWeight: '700',
  color: '#ffffffca',
  borderBottom: '2px solid #ffffffca',
  paddingBottom: '0.4rem',
  marginBottom: '0.1rem'
};


  return (

    <div style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif, Helvetica', minHeight: '100vh' }}>
    
    {/* STICKY TOP HEADER BAR */}
          <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          width: '100%',
          backgroundColor: '#162238',
          borderBottom: '2px solid #ffffffca',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
          boxSizing: 'border-box'
        }}
      >
        <div
          style={{
            maxWidth: 1500,
            margin: '0 auto',
            padding: '0.85rem 1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          {/* LEFT SIDE: TITLE + SUBTITLE STACKED VERTICALLY */}
          <div>
            <h2 style={{ margin: 0, fontFamily: 'Roboto', color: '#ffffffca', fontWeight: '800', fontSize: '2.8rem', lineHeight: 1.1, display: 'flex', alignItems: 'flex-start', }}>
              Know Your Heart
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', fontFamily: 'Roboto', color: '#94a3b8', fontSize: '1.0rem', fontWeight: '500' , display: 'flex', alignItems: 'flex-start',}}>
              Personal cardiovascular health dashboard 
            </p>
          </div>

          {/* HIDDEN CSV FILE INPUT */}
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv"
              onChange={handleCsvUpload}
              style={{ display: 'none' }}
            />

            {/* UPLOAD CSV (AUTOFILL) BUTTON */}
            <button
              type="button"
              onClick={() => csvInputRef.current?.click()}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                padding: '0.5rem 0.95rem',
                backgroundColor: '#107bb9d1',
                color: 'white',
                borderRadius: '6px',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '0.85rem',
                whiteSpace: 'nowrap'
              }}
            >
              <Upload size={16} />
              Upload CSV (Autofill)
            </button> 

          {/* RIGHT SIDE: DATE PICKER */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ ...labelSpanStyle, marginBottom: 0, fontFamily: 'Roboto', whiteSpace: 'nowrap', color: '#ffffffca',fontSize: '1.1rem', }}>
              Evaluation Date:
            </span>
            <input
              type="date"
              form="heart-entry-form"
              value={form.entry_date}
              onChange={(e) => setForm({ ...form, entry_date: e.target.value })}
              style={{ ...inputStyle, width: '165px', colorScheme: 'dark', border: '3px solid #ffffffca' }}
              required
            />
          </div>
        </div>
      </header>




      <div style={{ maxWidth: 1500, margin: '1.5rem auto', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif, Helvetica', padding: '0 1.5rem' }}>
        
          <form id="heart-entry-form" onSubmit={handleSaveAndExportAllCsv} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

            <div style={cardStyle}>
              <div style={{...cardHeaderStyle, fontSize: '2.1rem', fontFamily: 'Times New Roman',paddingBottom: '0.7rem', display: 'flex', alignItems: 'flex-start'}}>Your Heart is a Car</div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'center' }}>
                
                {/* 6 TEXT DESCRIPTORS WITH SYMBOLS */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem',  }}>
                  {[
                    { symbol: <Engine size={40} style={{color: '#f80e0eac'}}/>, title: 'Engine: Cardiovascular Fitness', desc: 'Provides power, efficiency, and endurance.', style: {color: '#f80e0eac',}, border: {border: '2px solid #f80e0eac',}  },
                    { symbol: <BatteryCharging size={40} style={{color: '#ffea00ba'}}/>, title: 'Electrical System: Electrical Rhythm & Conduction', desc: 'Controls the rhythm and coordination of your heart.', style: {  color: '#ffea00ba',} , border: {border: '2px solid #ffea00ba',} },
                    { symbol: <ShieldCogCorner size={40} style={{color: '#008cffbf'}}/>, title: 'Body & Frame: Heart Walls', desc: 'Gives shape, strength, and protection.', style: {  color: '#008cffbf',} , border: {border: '2px solid #008cffbf',}},
                    { symbol: <DoorClosedCog size={40} style={{color: '#00ff046a'}}/>, title: 'Doors: Heart Valves', desc: 'Open and close to keep blood flowing one way.', style: {  color: '#00ff046a',}  , border: {border: '2px solid #00ff046a',}},
                    { symbol: <EvCharger size={40} style={{color: '#ff8800a4'}}/>, title: 'Fuel System: Coronary Arteries', desc: 'Delivers oxygen-rich blood to the heart muscle.', style: {  color: '#ff8800a4',} , border: {border: '2px solid #ff8800a4',}},
                    { symbol: <LifeBuoy size={40} style={{color: '#b402faa5', }}/>, title: 'Tires: Healthy Lifestyle', desc: 'Keeps you stable and helps you go further.', style: {  color: '#b402faa5',} , border: {border: '2px solid #b402faa5',}},
                    { symbol: <BookHeart size={40} style={{color: '#fa02a3d3', }}/>, title: 'Car Manual: Current Health & Genetic Risk', desc: 'Reveals insight to your cariovascular processes.', style: {  color: '#fa02a3d3',} , border: {border: '2px solid #fa02a3d3',}},
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                      <span
                        style={{... item.border,
                          fontSize: '1.1rem',
                          lineHeight: 1.2,
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          padding: '0.4rem',
                          borderRadius: '6px',
                          
                          flexShrink: 0
                        }}
                      >
                        {item.symbol}
                      </span>
                      <div>
                        <div style={{...item.style, fontSize: '1.0rem', fontWeight: '700', display: 'flex', alignItems: 'flex-start', fontFamily: 'Times New Roman'}}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#ffffffca', lineHeight: 1.35 , display: 'flex', alignItems: 'flex-start',}}>
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* RIGHT COLUMN: IMAGE */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center',
                  width: 'fit-content',
                margin: '0.5rem auto 0',
                border: '1px solid #ffffff',
                borderRadius: '10px',
                padding: '0rem'
                }}>
                  <img
                    src="/car_edit1.png"
                    alt="Clinical Reference Diagram"
                    style={{
                      width: '100%',
                      maxWidth: '600px', // Adjust this to set your exact image size
                      height: 'auto',
                      objectFit: 'contain',
                      borderRadius: '8px'
                    }}
                  />
                </div>
              </div>
            </div>
        

        {/* PRIMARY PROFILE & BIOMETRICS */}
        <div style={ColRowStyle}>

          {/* RIGHT CARD */}
          <div style={{...cardStyle, border: '3px solid #f80e0ee9',}}>
            <div style={{...cardHeaderStyle,   color: '#f80e0ecb', borderBottom: '1px solid #f80e0ee9', fontSize: '1.4rem', fontFamily: 'Times New Roman',}}>  Cardiovascular Fitness:
            
            <p style={{ fontFamily: 'Times New Roman', color: '#f80e0eac', fontSize: '1.1rem', fontWeight: '500' , gap: '0.55rem'}}>
              <Engine size={20} style={{color: '#f80e0eac', marginTop: '5px'}}/> The Engine <Engine size={20} style={{color: '#f80e0eac', marginTop: '1px'}}/> 
            </p>
            
            </div>

            <div>
              <span style={{...labelSpanStyle , color: '#f80e0eac',}}>VO₂ max</span>
              <input type="text" placeholder="mL/kg/min" value={form.vo2} onChange={(e) => setForm({ ...form, vo2: e.target.value })} style={{...inputStyle, border: '1px solid #f80e0eac',}} />
            </div>
            <div style={inlinePairStyle}>
            <div>
              <span style={{...labelSpanStyle , color: '#f80e0eac',}}>Resting HR</span>
              <input type="text" placeholder="bpm" value={form.hr} onChange={(e) => setForm({ ...form, hr: e.target.value })} style={{...inputStyle, border: '1px solid #f80e0eac',}} />
            </div>
            <div>
              <span style={{...labelSpanStyle , color: '#f80e0eac',}}>Age</span>
              <input type="text" placeholder="35" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} style={{...inputStyle, border: '1px solid #f80e0eac',}} required />
            </div>
            </div>
            <div>
              <span style={{...labelSpanStyle , color: '#f80e0eac',}}>Ejection Frac.</span>
              <input type="text" placeholder="%" value={form.ef} onChange={(e) => setForm({ ...form, ef: e.target.value })} style={{...inputStyle, border: '1px solid #f80e0eac',}} />
            </div>
            <div style={inlinePairStyle}>
            <div>
              <span style={{...labelSpanStyle , color: '#f80e0eac',}}>Weight</span>
              <input type="text" placeholder="kg" value={form.wt} onChange={(e) => setForm({ ...form, wt: e.target.value })} style={{...inputStyle, border: '1px solid #f80e0eac',}} />
            </div>
            <div>
              <span style={{...labelSpanStyle , color: '#f80e0eac',}}>Height</span>
              <input type="text" placeholder="cm" value={form.ht} onChange={(e) => setForm({ ...form, ht: e.target.value })} style={{...inputStyle, border: '1px solid #f80e0eac',}} />
            </div>
            </div>
          </div>
        

        {/* METABOLIC PANEL */}
        <div style={{...cardStyle, border: '3px solid #ff8800c8',}}>
          <div style={{...cardHeaderStyle, color: '#ff8800cb', borderBottom: '1px solid #ff8800', fontSize: '1.4rem', fontFamily: 'Times New Roman',}}> Coronary Arteries:
            
            <p style={{ color: '#ff8800a4', fontSize: '1.1rem', fontWeight: '500' , gap: '0.55rem'}}>
              <EvCharger size={20} style={{color: '#ff8800a4'}}/> The Fuel System <EvCharger size={20} style={{color: '#ff8800a4'}}/> 
            </p>

          
          </div>
          


          <div style={inlinePairStyle}>
          <div>
            <span style={{...labelSpanStyle , color: '#ff8800a4',}}>Blood Pressure</span>
            <input type="text" placeholder="e.g. 125/78" value={form.bp} onChange={(e) => setForm({ ...form, bp: e.target.value })} style={{...inputStyle, border: '1px solid #ff8800a4',}} />
          </div>
          <div>
            <span style={{...labelSpanStyle , color: '#ff8800a4',}}>hs-CRP (mg/L)</span>
            <input type="text" placeholder="e.g. 1.1" value={form.crp} onChange={(e) => setForm({ ...form, crp: e.target.value })} style={{...inputStyle, border: '1px solid #ff8800a4',}} />
          </div>
          </div>
          
          <div style={inlinePairStyle}>
          <div>
            <span style={{...labelSpanStyle , color: '#ff8800a4',}}>LDL-C (mmol/L)</span>
            <input type="text" placeholder="e.g. 90" value={form.ldl} onChange={(e) => setForm({ ...form, ldl: e.target.value })} style={{...inputStyle, border: '1px solid #ff8800a4',}} />
          </div>
          <div>
            <span style={{...labelSpanStyle , color: '#ff8800a4',}}>HDL-C (mmol/L)</span>
            <input type="text" placeholder="e.g. 40" value={form.hdl} onChange={(e) => setForm({ ...form, hdl: e.target.value })} style={{...inputStyle, border: '1px solid #ff8800a4',}} />
          </div>
          </div>
          <div style={inlinePairStyle}>
          <div>
            <span style={{...labelSpanStyle , color: '#ff8800a4',}}>ApoB (g/L)</span>
            <input type="text" placeholder="e.g. 80" value={form.apob} onChange={(e) => setForm({ ...form, apob: e.target.value })} style={{...inputStyle, border: '1px solid #ff8800a4',}} />
          </div>
                     
          <div>
            <span style={{...labelSpanStyle , color: '#ff8800a4',}}>Lp(a)</span>
            <input type="text" placeholder="Include units: e.g. 80 nmol/L" value={form.lpa} onChange={(e) => setForm({ ...form, lpa: e.target.value })} style={{...inputStyle, border: '1px solid #ff8800a4',}} />
          </div>
          </div> 
          <div>
            <span style={{...labelSpanStyle , color: '#ff8800a4',}}>HbA1c</span>
            <input type="text" placeholder="Include units: e.g. 5.7%" value={form.hba1c} onChange={(e) => setForm({ ...form, hba1c: e.target.value })} style={{...inputStyle, border: '1px solid #ff8800a4',}} />
          </div>
        </div>
       
          <div style={{...cardStyle, border: '3px solid #b402fae0',}}>
          <div style={{...cardHeaderStyle, color: '#b402facd', borderBottom: '1px solid #b402fae0', fontSize: '1.4rem', fontFamily: 'Times New Roman',}}> Healthy Lifestyle:

           <p style={{ fontFamily: 'Times New Roman', color: '#b402fa9f', fontSize: '1.1rem', fontWeight: '500' , gap: '0.55rem'}}>
              <LifeBuoy size={20} style={{color: '#b402fa9f'}}/>  The Tires  <LifeBuoy size={20} style={{color: '#b402fa9f'}}/>
            </p>
          
          </div>

          <div>
            <span style={{...labelSpanStyle , color: '#b402fa9f',}}> Exercise (m/wk)</span>
            <input type="text" placeholder="e.g. 60" value={form.exercise} onChange={(e) => setForm({ ...form, exercise: e.target.value })} style={{...inputStyle, border: '1px solid #b402fa9f',}} />
          </div>
          <div>
            <span style={{...labelSpanStyle , color: '#b402fa9f',}}>Daily Steps</span>
            <input type="text" placeholder="e.g. 9,000" value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} style={{...inputStyle, border: '1px solid #b402fa9f',}} />
          </div>
          <div>
            <span style={{...labelSpanStyle , color: '#b402fa9f',}}>Sleep (h/nt)</span>
            <input type="text" placeholder="e.g. 8" value={form.sleep} onChange={(e) => setForm({ ...form, sleep: e.target.value })} style={{...inputStyle, border: '1px solid #b402fa9f',}} />
          </div>
          <div style={inlinePairStyle}>
          <div>
            <span style={{...labelSpanStyle , color: '#b402fa9f',}}>Stress Level</span>
            <select value={form.category_stress} onChange={(e) => setForm({ ...form, category_stress: e.target.value })} style={{...inputStyle, border: '1px solid #b402fa9f',}}>
              <option value="" style={{ color: '#000' }}>Not Evaluated</option>
              {stressOptions.map((opt) => <option key={opt} value={opt} style={{ color: '#000' }}>{opt}</option>)}
            </select>
          </div>
          <div>
            <span style={{...labelSpanStyle , color: '#b402fa9f',}}>Smoking Status</span>
            <select value={form.category_smoker} onChange={(e) => setForm({ ...form, category_smoker: e.target.value })} style={{...inputStyle, border: '1px solid #b402fa9f',}}>
              <option value="" style={{ color: '#000' }}>Not Evaluated</option>
              {smokingOptions.map((opt) => <option key={opt} value={opt} style={{ color: '#000' }}>{opt}</option>)}
            </select>
          </div>
          </div>
        </div>
        </div>


        <div style={ColRowStyle2}>

        {/* METABOLIC PANEL */}
          <div style={{...cardStyle, border: '3px solid #fffb00d7',}}>
          <div style={{...cardHeaderStyle, color: '#ffea00c4', borderBottom: '1px solid #fffb00d7',fontFamily: 'Times New Roman', fontSize: '1.3rem',}}> Heart Rhythm & Conduction:
           <p style={{ fontFamily: 'Times New Roman', color: '#ffea00a4', fontSize: '0.85rem', fontWeight: '500' , gap: '0.55rem'}}>
              <BatteryCharging size={18} style={{color: '#ffea00a4'}}/> Electrical System <BatteryCharging size={18} style={{color: '#ffea00a4'}}/> 
            </p>          
          </div>
          <span style={{...labelSpanStyle , color: '#ffea00a4', marginBottom: '0.0rem'}}> ECG / Rhythm Findings</span>
          <div>
            <textarea placeholder="Record sinus rhythm, conduction abnormalities, or AF history." value={form.ecg_comments} onChange={(e) => e.target.value.length <= 500 && setForm({ ...form, ecg_comments: e.target.value })} style={{ ...inputStyle, height: '156px', resize: 'none', border: '1px solid #ffea00a4', }} />
          </div>
          </div>
          

          <div style={{...cardStyle, border: '3px solid #008cffe8',}}>
          <div style={{...cardHeaderStyle, color: '#008cffb4', borderBottom: '1px solid #008cffe8',fontFamily: 'Times New Roman', fontSize: '1.3rem',}}> Heart Wall Structure:
            <p style={{ fontFamily: 'Times New Roman', color: '#008cffbf', fontSize: '0.85rem', fontWeight: '500' , gap: '0.55rem'}}>
              <ShieldCogCorner size={18} style={{color: '#008cffb4'}}/> Body & Frame <ShieldCogCorner size={18} style={{color: '#008cffb4'}}/> 
            </p>          
          </div>
          <span style={{...labelSpanStyle , color: '#008cffb4', marginBottom: '0.0rem'}}>Structural Assessment </span>
          <div>
            <textarea placeholder="Record chamber size, wall thickness, diastolic function..." value={form.struct_comments} onChange={(e) => e.target.value.length <= 500 && setForm({ ...form, struct_comments: e.target.value })} style={{ ...inputStyle, height: '156px', resize: 'none', border: '1px solid #008cffb4', }} />
          </div>
          </div>


          <div style={{...cardStyle, border: '3px solid #089e0b',}}>
          <div style={{...cardHeaderStyle, color: '#089e0bd3', borderBottom: '1px solid #089e0b', fontSize: '1.3rem', fontFamily: 'Times New Roman',}}> Heart Valve Function:
            <p style={{ fontFamily: 'Times New Roman', color: '#089e0bb6', fontSize: '0.85rem', fontWeight: '500' , gap: '0.55rem'}}>
              <DoorClosedCog size={18} style={{color: '#089e0bb6'}}/> The Doors <DoorClosedCog size={18} style={{color: '#089e0bb6'}}/> 
            </p>          
          </div>
          <span style={{...labelSpanStyle , color: '#089e0bb6', marginBottom: '0.0rem'}}>Valve Assessment </span>
          <div>
            <textarea placeholder="Document stenosis, regurgitation, severity..." value={form.valve_comments} onChange={(e) => e.target.value.length <= 500 && setForm({ ...form, valve_comments: e.target.value })} style={{ ...inputStyle, height: '156px', resize: 'none', border: '1px solid #089e0bb6', }} />
          </div>
          </div>
        

        {/* DIAGNOSTICS & CORONARY */}
          <div style={{...cardStyle, border: '3px solid #fa02a3',}}>
            <div style={{...cardHeaderStyle, color: '#fa02a3d3', borderBottom: '1px solid #fa02a3', fontSize: '1.3rem', fontFamily: 'Times New Roman',}}> Background History:
            
            <p style={{ fontFamily: 'Times New Roman', color: '#fa02a3d3', fontSize: '0.85rem', fontWeight: '500' , gap: '0.65rem'}}>
              <BookHeart size={18} style={{color: '#fa02a3d3'}}/> The Manual <BookHeart size={18} style={{color: '#fa02a3d3'}}/> 
            </p>          


            </div>
            <div style={inlinePairStyle}>
            <div>
              <span style={{...labelSpanStyle , color: '#fa02a3d3',}}>Family History of Premature CVD</span>
              <textarea placeholder="Family history, age at event..." value={form.family_comments} onChange={(e) => e.target.value.length <= 500 && setForm({ ...form, family_comments: e.target.value })} style={{ ...inputStyle, height: '165px', resize: 'none', border: '1px solid #fa02a3d3', }} />
            </div>
            <div>
              <span style={{...labelSpanStyle , color: '#fa02a3d3',}}>Medications / Medical History</span>
              <textarea placeholder="Medications, diabetes, kidney disease..." value={form.medical_comments} onChange={(e) => e.target.value.length <= 500 && setForm({ ...form, medical_comments: e.target.value })} style={{ ...inputStyle, height: '165px', resize: 'none', border: '1px solid #fa02a3d3', }} />
            </div>
            </div>
          </div>

          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '1rem',
              width: 'fit-content',
              margin: '0.5rem auto 0',
              border: '3px solid #e2e8f0',
              borderRadius: '10px',
              padding: '0.7rem'
            }}
          >
            {/* SAVE TO DB & DOWNLOAD FULL DB CSV */}
            <button
              type="submit"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.55rem 0.9rem',
                backgroundColor: '#f59f0bc4',
                color: 'white',
                width: '260px',
                height: '50px',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '0.95rem',
                whiteSpace: 'nowrap'
              }}
            >
              <Database size={18} />
              Save & Export Full DB
            </button>

            {/* 2. SAVE AS PNG */}
            <button
              type="button"
              onClick={handleDownloadPng}
              style={{
                padding: '0.55rem 0.9rem',
                backgroundColor: '#06e974a7',
                color: 'white',
                width: '260px',
                height: '50px',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '0.95rem',
                whiteSpace: 'nowrap'
              }}
            >
              Save as PNG
            </button>
          </div>
      </form>
    </div>
    </div>
  );
}
