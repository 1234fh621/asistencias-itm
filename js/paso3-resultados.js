// ═══════════════════════════════════════════════════════════════════════════
// PASO 3 — RENDER DE RESULTADOS
// ═══════════════════════════════════════════════════════════════════════════
const TL = {
  FALTA:['tag-falta','Falta'],
  RETARDO_MENOR:['tag-retmenor','Retardo menor'],
  RETARDO_MAYOR:['tag-retmayor','Retardo mayor'],
  OMISION_ENTRADA:['tag-omision','Omisión de entrada'],
  OMISION_SALIDA:['tag-omision','Omisión de salida'],
};

function renderResultados(){
  const tbody = document.getElementById('bodyResultados');
  tbody.innerHTML = '';
  if(!resultados.length){
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#3a5a3a;padding:18px;font-size:11px">✓ Sin incidencias registradas.</td></tr>';
    return;
  }
  for(const r of resultados){
    let obs = '';
    for(const inc of r.incidencias){
      obs += `<div style="margin-bottom:5px"><span style="font-size:10px;font-weight:700;color:#333;margin-right:4px">${fmtDia(inc.fecha)}</span>`;
      if(inc.bloqueLabel) obs += `<span style="font-size:9px;color:#1a3a6c;background:#dce8f5;border:1px solid #b0cce0;border-radius:2px;padding:1px 4px;margin-right:3px;font-weight:700">${inc.bloqueLabel}</span>`;
      for(const t of inc.tipos){ const [cls,lbl]=TL[t]||['',t]; obs += `<span class="tag ${cls}">${lbl}</span>`; }
      if(inc.esAusencia) obs += ` <span style="font-size:10px;color:#888">Sin checadas</span>`;
      for(const c of inc.refs) obs += `<div class="chk">${c}</div>`;
      obs += '</div>';
    }
    const schedLabel = r.horarioVariable
      ? '<span style="font-size:9px;background:#e8edf2;border:1px solid #c0ccd8;border-radius:2px;padding:1px 5px;color:#1a3a6c;font-weight:700;margin-left:4px">HORARIO VARIABLE</span>'
      : `<span style="font-size:9px;color:#888">${r.horaEntrada}–${r.horaSalida}</span>`;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.no}</td><td>${r.nombre} ${r.apellidos}<br>${schedLabel}</td>
      <td><span class="pill-depto">${r.depto||'—'}</span></td>
      <td style="max-width:360px">${obs}</td>`;
    tbody.appendChild(tr);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// EXPORTAR A TXT (compatible con Word/Excel al abrir)
// ═══════════════════════════════════════════════════════════════════════════
const TIPO_LABELS = {
  FALTA: 'Falta',
  RETARDO_MENOR: 'Retardo menor',
  RETARDO_MAYOR: 'Retardo mayor',
  OMISION_ENTRADA: 'Omisión de entrada',
  OMISION_SALIDA: 'Omisión de salida',
};

function buildFilasWord(){
  const filas = [];
  for(const r of resultados){
    const nombre = `${r.nombre} ${r.apellidos}`.trim();
    const horario = r.horarioVariable ? 'Variable' : `${r.horaEntrada} – ${r.horaSalida}`;
    for(const inc of r.incidencias){
      const fechaRef = inc.esAusencia ? fmtDia(inc.fecha) : (inc.refs[0] || fmtDia(inc.fecha));
      const observacion = inc.tipos.map(t => TIPO_LABELS[t] || t).join(' - ').toUpperCase();
      filas.push({ no: r.no, nombre, horario, fecha: fechaRef, observacion });
    }
  }
  return filas;
}

function exportarTxt(){
  const btn = document.getElementById('btnExportWord');
  btn.disabled = true;
  btn.textContent = 'Generando...';
  try {
    const filas = buildFilasWord();
    const periodoIni = document.getElementById('periodoInicio').value;
    const periodoFin = document.getElementById('periodoFin').value;

    const lineas = [];
    lineas.push('No.\tNOMBRE\tHORARIO\tFECHA\tOBSERVACIONES');
    for(const f of filas){
      lineas.push(`${f.no}\t${f.nombre}\t${f.horario}\t${f.fecha}\t${f.observacion}`);
    }

    const contenido = lineas.join('\r\n');
    const blob = new Blob(['\uFEFF' + contenido], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Asistencias_ITM_${periodoIni}_${periodoFin}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  } catch(e){
    console.error(e);
    alert('Error al generar el archivo: ' + e.message);
  }
  btn.disabled = false;
  btn.textContent = '⬇ Exportar a Bloc de notas';
}
