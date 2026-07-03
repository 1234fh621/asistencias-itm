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
// EXPORTAR A PDF (reporte general, todos los docentes)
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
    const primerProfe = resultados[0];
    const nombrePersona = `${primerProfe.nombre} ${primerProfe.apellidos}`.trim();
    const numero = primerProfe.no;

    const filas = [];
    for(const r of resultados){
      for(const inc of r.incidencias){
        const fechaRef = inc.esAusencia ? fmtDia(inc.fecha) : (inc.refs[0] || fmtDia(inc.fecha));
        const observacion = inc.tipos.map(t => TIPO_LABELS[t] || t).join(' - ');
        filas.push(`<tr>
          <td>${r.no}</td>
          <td>${r.nombre}</td>
          <td>${r.apellidos}</td>
          <td>${fechaRef}</td>
          <td>${observacion}</td>
        </tr>`);
      }
    }

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<title>Asistencias ITM</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; font-size: 11px; padding: 20px 30px; }
  .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; border-bottom: 2px solid #1a2b3c; padding-bottom: 10px; }
  .header img { height: 60px; object-fit: contain; }
  .header-center { text-align: center; }
  .header-center img { height: 55px; }
  .header-center p { font-size: 13px; font-weight: bold; color: #1a2b3c; margin-top: 4px; }
  .header-center small { font-size: 10px; color: #444; }
  .presente { text-align: right; margin-bottom: 10px; font-size: 11px; }
  .presente strong { display: block; }
  .intro { margin-bottom: 14px; font-size: 11px; line-height: 1.6; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th { background: #1a2b3c; color: #fff; padding: 6px 8px; text-align: left; font-size: 10px; text-transform: uppercase; }
  td { padding: 5px 8px; border: 1px solid #ccc; font-size: 11px; }
  tr:nth-child(even) td { background: #f5f5f5; }
  @media print { body { padding: 10px 20px; } }
</style>
</head>
<body>

<div class="header">
  <img src="img/LOGO-VERTICAL-TECNM.png" alt="TecNM"/>
  <div class="header-center">
    <img src="img/SEP_Logo_2026.png" alt="SEP"/>
  </div>
  <img src="img/LOGO-VERTICAL-TECNM.png" alt="TecNM"/>
</div>

<div class="presente">
  <strong>Presente</strong>
  x ${numero}
</div>

<div class="intro">
  <p>Por medio de la presente</p>
  <p><strong>${nombrePersona}</strong></p>
</div>

<table>
  <thead>
    <tr>
      <th>No.</th>
      <th colspan="2">Nombre</th>
      <th>Horario</th>
      <th>Observaciones</th>
    </tr>
  </thead>
  <tbody>
    ${filas.join('\n')}
  </tbody>
</table>

</body>
</html>`;

    const ventana = window.open('', '_blank');
    ventana.document.write(html);
    ventana.document.close();
    ventana.focus();
    setTimeout(() => ventana.print(), 600);

  } catch(e){
    console.error(e);
    alert('Error al generar el PDF: ' + e.message);
  }
  btn.disabled = false;
  btn.textContent = '⬇ Exportar a PDF';
}

// ═══════════════════════════════════════════════════════════════════════════
// GENERAR MEMO OFICIAL — membrete TecNM/ITM Mexicali (2 páginas)
// Mapeo de imágenes (carpeta img/):
//   memo_img2.png → banner "Educación" SEP + TecNM (encabezado)
//   memo_img1.png → fondo decorativo de página completa
//                    (bandera esq. sup. derecha + "2026 Margarita Maza" +
//                    línea guinda inferior, ya integrados en una sola imagen)
//   memo_img3.jpg → insignia ITM (pie de página)
//   memo_img5.png → insignia "Espacio 100% libre de plástico" (pie de página)
//   memo_img4.jpg → insignia "Norma Mexicana en Igualdad Laboral" (pie de página)
//   memo_img7.png → espacio de firma (actualmente vacío/transparente)
// ═══════════════════════════════════════════════════════════════════════════
function generarMemo(){
  const numeroMemo = prompt('Ingresa el número de memo (ej. 070):');
  if(!numeroMemo) return;

  const r = resultados[0];
  const nombrePersona = `${r.apellidos} ${r.nombre}`.toUpperCase();
  const hoy = new Date();
  const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const fechaHoy = `${hoy.getDate()}/${meses[hoy.getMonth()]}/${hoy.getFullYear()}`;
  const periodoIni = document.getElementById('periodoInicio').value;
  const periodoFin = document.getElementById('periodoFin').value;
  const mIni = meses[parseInt(periodoIni.split('-')[1])-1].toUpperCase();
  const mFin = meses[parseInt(periodoFin.split('-')[1])-1].toUpperCase();
  const yFin = periodoFin.split('-')[0];

  const filas = [];
  for(const inc of r.incidencias){
    const fechaRef = inc.esAusencia ? fmtDia(inc.fecha) : (inc.refs[0] || fmtDia(inc.fecha));
    const observacion = inc.tipos.map(t => TIPO_LABELS[t] || t).join(' - ');
    filas.push(`<tr>
      <td>${r.no}</td>
      <td>${r.nombre} ${r.apellidos}</td>
      <td>${fechaRef}</td>
      <td style="font-style:italic">${observacion}</td>
    </tr>`);
  }

  const BASE = 'img/';

  const footerHTML = `
    <div class="memo-footer">
      <div class="footer-address">
        Av. Tecnológico S/N Col. Elías Calles C.P. 21376, Mexicali, B.C.<br/>
        Tel. (686) 580 49 80 al 84, email: direccion@itmexicali.edu.mx | <strong>www.itmexicali.edu.mx</strong>
      </div>
      <div class="footer-badges">
        <img src="${BASE}memo_img3.jpg" alt="ITM"/>
        <img src="${BASE}memo_img5.png" alt="Espacio 100% libre de plástico"/>
        <img src="${BASE}memo_img4.jpg" alt="Norma Mexicana en Igualdad Laboral"/>
      </div>
    </div>`;

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<title>Memo RH-${numeroMemo}-${hoy.getFullYear()}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  @page { size: letter; margin: 0; }
  body { font-family: Arial, sans-serif; font-size: 11px; color:#000; }

  .memo-page {
    position: relative;
    width: 8.5in;
    min-height: 11in;
    padding: 40px 55px 130px 55px;
    background-image: url('${BASE}memo_img1.png');
    background-repeat: no-repeat;
    background-size: 100% 100%;
    page-break-after: always;
  }
  .memo-page:last-child { page-break-after: auto; }

  .top-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px; }
  .top-header img { height: 55px; object-fit: contain; }
  .top-header .depto-text { text-align:right; font-size:11px; line-height:1.5; font-weight:bold; color:#1a1a1a; max-width:260px; }

  .fecha-memo { text-align: right; margin-bottom: 4px; font-size: 11px; }
  .destinatario { margin: 16px 0 4px 0; font-weight: bold; font-size: 12px; color:#b00020; }
  .puesto { font-weight: bold; font-size: 11px; margin-bottom: 4px; color:#b00020; }
  .presente { font-weight: bold; margin-bottom: 12px; text-decoration: underline; color:#b00020; }
  .intro { margin-bottom: 12px; line-height: 1.6; }

  table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
  th { background:#fff; color:#000; border:1px solid #999; padding: 5px 6px; font-size: 10px; text-align:left; }
  td { padding: 4px 6px; font-size: 11px; border: 1px solid #999; }
  tr:nth-child(even) td { background: #f5f5f5; }

  .legal { font-size: 10px; line-height: 1.7; margin-bottom: 10px; }
  .legal ul { margin-left: 18px; }
  .legal li { margin-bottom: 3px; }

  .atentamente { text-align: center; margin: 60px 0 6px 0; font-weight: bold; letter-spacing: 2px; }
  .lema { text-align: center; font-style: italic; font-size: 10px; margin-bottom: 16px; }
  .firma-space { height: 90px; display:flex; align-items:flex-end; justify-content:center; margin-bottom:6px; }
  .firma-space img { max-height: 90px; object-fit: contain; }
  .firmante { text-align: center; font-weight: bold; font-size: 11px; margin-bottom: 2px; }
  .firmante-puesto { text-align: center; font-size: 10px; }
  .ccp { font-size: 9px; margin-top: 30px; color: #444; }

  .memo-footer {
    position: absolute;
    bottom: 55px;
    left: 55px;
    right: 55px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 9px;
    color: #333;
  }
  .footer-address strong { color:#1a2b3c; }
  .footer-badges { display:flex; gap:8px; align-items:center; }
  .footer-badges img { height: 34px; object-fit: contain; }
</style>
</head>
<body>

<!-- PÁGINA 1 -->
<div class="memo-page">
  <div class="top-header">
    <img src="${BASE}memo_img2.png" alt="SEP / TecNM"/>
    <div class="depto-text">
      Instituto Tecnológico de Mexicali<br/>
      Subdirección de Servicios Administrativos<br/>
      Departamento de Recursos Humanos
    </div>
  </div>

  <div class="fecha-memo">Mexicali, BC, ${fechaHoy}</div>
  <div class="fecha-memo"><strong>Memo No.:</strong> RH–${numeroMemo} /${hoy.getFullYear()}</div>
  <div class="fecha-memo"><strong>Asunto:</strong> Reporte de Incidencias</div>

  <div class="destinatario">${nombrePersona}</div>
  <div class="puesto">PERSONAL DE ASISTENCIA Y APOYO A LA EDUCACIÓN</div>
  <div class="presente">PRESENTE.-</div>

  <div class="intro">
    Por medio de la presente, se hace entrega del reporte de incidencias correspondiente al periodo <strong>${mIni} - ${mFin} ${yFin}</strong>.
  </div>

  <table>
    <thead>
      <tr><th>No.</th><th>NOMBRE</th><th>HORARIO</th><th>OBSERVACIONES</th></tr>
    </thead>
    <tbody>${filas.join('\n')}</tbody>
  </table>

  <div class="legal">
    De acuerdo con lo establecido en el <strong>Reglamento de las Condiciones Generales de Trabajo del Personal de la SEP, Capítulo XIV, Artículo 80</strong>, se considera lo siguiente respecto a los registros de checada:
    <br/><br/>
    <ul>
      <li>Por cada dos retardos menores de 11 a 20 minutos acumulados durante un mes, se hará acreedor a una nota mala.</li>
      <li>Cada retardo mayor de 21 a 30 minutos equivale a una nota mala.</li>
      <li>Un retardo mayor a 30 minutos no permite el registro de entrada y es considerado como falta no justificada.</li>
    </ul>
    <br/>
    Asimismo, conforme al <strong>Reglamento de las Condiciones Generales de Trabajo del Personal de la SEP, capítulo VI, artículo 36 y 37</strong>, solo se podrán justificar un máximo de dos retardos por quincena.
    <br/><br/>
    <strong>Inasistencias (faltas) y sanción (Art. 153):</strong>
    <ul>
      <li>Por cada una falta no justificada es equivalente a una amonestación verbal.</li>
      <li>Por cada dos faltas injustificadas es equivalente a amonestación por escrito.</li>
      <li>Por cada tres faltas injustificadas es equivalente a un día de suspensión.</li>
    </ul>
    <br/>
    <strong>De las Omisiones de Entrada y Salida:</strong>
    <br/><br/>
    Se considera <strong>abandono de labores</strong>, salvo que se justifique por el jefe inmediato. Se sanciona con <strong>2 días de suspensión por cada una.</strong>
    <br/><br/>
    Se le informa que deberá presentar ante el Departamento de Recursos Humanos la documentación que justifique las incidencias señaladas, dentro del plazo establecido en la normatividad aplicable (72 hrs. hábiles); de no hacerlo, serán consideradas como injustificadas para los efectos administrativos correspondientes.
    <br/><br/>
    Sin otro particular, quedo a su disposición para cualquier duda o aclaración.
  </div>

  ${footerHTML}
</div>

<!-- PÁGINA 2 -->
<div class="memo-page">
  <div class="atentamente">A T E N T A M E N T E</div>
  <div class="lema">
    <em>Excelencia en Educación Tecnológica®</em><br/>
    <em>La Tecnología para el Bien de la Humanidad®</em>
  </div>

  <div class="firma-space">
    <img src="${BASE}memo_img7.png" alt="Firma"/>
  </div>

  <div class="firmante">ALMA YESENIA GONZALEZ MEZA</div>
  <div class="firmante-puesto">JEFA DEL DEPARTAMENTO DE RECURSOS HUMANOS</div>

  <div class="ccp">c.c.p. Archivo<br/>MDJLP/RRV/AYGM/eipf*</div>

  ${footerHTML}
</div>

</body>
</html>`;

  const ventana = window.open('', '_blank');
  ventana.document.write(html);
  ventana.document.close();
  ventana.focus();
  setTimeout(() => ventana.print(), 600);
}
