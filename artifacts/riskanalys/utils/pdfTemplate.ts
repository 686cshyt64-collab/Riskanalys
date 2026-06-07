import type { RiskAnalysData } from "@/context/RiskAnalysContext";

const ORANGE = "#E8601C";
const DARK = "#2c3e50";
const LIGHT_GREY = "#f9f9f9";

function ppeIcon(label: string): string {
  const l = label.toLowerCase();
  if (l.includes("handskar")) return "🧤";
  if (l.includes("glasögon")) return "🥽";
  if (l.includes("skor")) return "👢";
  if (l.includes("hörsel")) return "🎧";
  if (l.includes("kläder")) return "👕";
  return "🦺";
}

function riskRowsHtml(risks: RiskAnalysData["risks"]): string {
  return risks
    .map((row, i) => {
      const bg = i % 2 === 0 ? "#ffffff" : LIGHT_GREY;
      return `<tr style="background:${bg};">
        <td style="padding:8px 10px;border:1px solid #ddd;font-weight:bold;vertical-align:top;font-size:11px;">${row.arbetsmoment}</td>
        <td style="padding:8px 10px;border:1px solid #ddd;vertical-align:top;font-size:11px;">${row.risk}</td>
        <td style="padding:8px 10px;border:1px solid #ddd;vertical-align:top;font-size:11px;">${row.konsekvens}</td>
        <td style="padding:8px 10px;border:1px solid #ddd;vertical-align:top;font-size:11px;">${row.skyddsatgard}</td>
      </tr>`;
    })
    .join("");
}

function ppeHtml(items: RiskAnalysData["ppe_items"]): string {
  return items
    .map(
      (item) => `
    <div style="display:inline-block;text-align:center;margin:0 12px 10px 0;width:80px;vertical-align:top;">
      <div style="width:56px;height:56px;border-radius:50%;border:2px solid ${ORANGE};
                  display:inline-flex;align-items:center;justify-content:center;
                  font-size:24px;margin:0 auto 6px auto;background:#fff;">${ppeIcon(item.ppe_label)}</div>
      <div style="font-size:10px;color:#333;line-height:1.3;">${item.ppe_label}</div>
    </div>`,
    )
    .join("");
}

function logoHtml(data: RiskAnalysData): string {
  if (data.company.logoBase64) {
    const mime = data.company.logoMime ?? "image/png";
    return `<img src="data:${mime};base64,${data.company.logoBase64}" alt="Logo" style="max-height:70px;max-width:120px;display:block;margin:0 auto 4px auto;">`;
  }
  return `<div style="font-size:20px;font-weight:900;color:${ORANGE};margin-bottom:4px;">${data.company.company_name}</div>`;
}

function signatureHtml(data: RiskAnalysData): string {
  if (data.signatureBase64) {
    const mime = data.signatureMime ?? "image/png";
    return `<img src="data:${mime};base64,${data.signatureBase64}" alt="Signatur" style="max-height:36px;max-width:120px;display:block;margin-top:4px;">`;
  }
  return `<div style="min-height:30px;border-bottom:1px solid #aaa;margin-top:6px;"></div>`;
}

export function buildPdfHtml(data: RiskAnalysData): string {
  const d = data;
  return `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font-family:Arial,Helvetica,sans-serif; font-size:12px; color:#333; background:#fff; }
  .page { width:794px; min-height:1123px; margin:0 auto; background:#fff; display:flex; flex-direction:column; }
  .header { display:flex; align-items:center; padding:20px 28px 14px 28px; border-bottom:3px solid ${ORANGE}; }
  .header-logo { min-width:130px; text-align:center; }
  .company-name { font-size:18px; font-weight:900; color:${DARK}; letter-spacing:1px; }
  .company-tagline { font-size:11px; color:${ORANGE}; letter-spacing:2px; border-top:1px solid ${ORANGE}; border-bottom:1px solid ${ORANGE}; padding:2px 6px; margin-top:2px; display:inline-block; }
  .header-title { padding-left:28px; }
  .title-main { font-size:36px; font-weight:900; color:${ORANGE}; line-height:1; letter-spacing:1px; }
  .title-sub { font-size:18px; font-weight:700; color:${DARK}; letter-spacing:1px; }
  .project-info { display:flex; flex-wrap:wrap; padding:12px 28px; border-bottom:2px solid ${ORANGE}; gap:6px 0; }
  .project-info .col { width:50%; }
  .info-row { display:flex; align-items:baseline; margin-bottom:5px; font-size:11px; }
  .info-label { font-weight:bold; color:${ORANGE}; min-width:130px; }
  .info-value { color:#333; border-bottom:1px solid #aaa; min-width:100px; padding-bottom:1px; }
  .section-header { display:flex; align-items:center; margin:14px 28px 6px 28px; gap:8px; }
  .section-icon { width:30px; height:30px; background:${ORANGE}; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:14px; color:#fff; flex-shrink:0; }
  .section-title { font-size:13px; font-weight:900; color:${DARK}; letter-spacing:0.5px; text-transform:uppercase; }
  .section-body { margin:0 28px 8px 28px; font-size:11px; line-height:1.6; color:#333; }
  .risk-table { width:calc(100% - 56px); margin:0 28px 8px 28px; border-collapse:collapse; font-size:11px; }
  .risk-table thead tr { background:${ORANGE}; color:#fff; }
  .risk-table thead th { padding:7px 9px; text-align:left; font-weight:bold; border:1px solid #c0500f; }
  .risk-table tbody td { border:1px solid #ddd; padding:6px 9px; vertical-align:top; }
  .ppe-container { margin:0 28px 8px 28px; }
  .approval-table { width:calc(100% - 56px); margin:6px 28px 10px 28px; border-collapse:collapse; }
  .approval-table td { border:1px solid #aaa; padding:10px 12px; font-size:11px; width:33.3%; vertical-align:top; }
  .field-label { font-weight:bold; color:#555; font-size:10px; display:block; margin-bottom:4px; }
  .field-value { border-bottom:1px solid #aaa; min-height:16px; display:block; padding-bottom:2px; font-size:11px; }
  .footer { margin-top:auto; background:${DARK}; color:#fff; display:flex; justify-content:space-around; align-items:center; padding:8px 28px; font-size:10px; }
  .footer span { display:flex; align-items:center; gap:5px; }
</style>
</head>
<body>
<div class="page">
  <div class="header">
    <div class="header-logo">
      ${logoHtml(d)}
      <div class="company-name">${d.company.company_name}</div>
      <div class="company-tagline">— ${d.company.company_tagline} —</div>
    </div>
    <div class="header-title">
      <div class="title-main">RISKANALYS</div>
      <div class="title-sub">VENTILATIONSINSTALLATION</div>
    </div>
  </div>

  <div class="project-info">
    <div class="col">
      <div class="info-row"><span class="info-label">Projekt:</span><span class="info-value">${d.project.projekt}</span></div>
      <div class="info-row"><span class="info-label">Entreprenör:</span><span class="info-value">${d.project.entreprenor}</span></div>
      <div class="info-row"><span class="info-label">Arbetsmoment:</span><span class="info-value">${d.project.arbetsmoment_info}</span></div>
    </div>
    <div class="col">
      <div class="info-row"><span class="info-label">Datum:</span><span class="info-value">${d.project.datum}</span></div>
      <div class="info-row"><span class="info-label">Ansvarig arbetsledare:</span><span class="info-value">${d.project.ansvarig}</span></div>
    </div>
  </div>

  <div class="section-header">
    <div class="section-icon">📝</div>
    <div class="section-title">Arbetsbeskrivning</div>
  </div>
  <div class="section-body">${d.arbetsbeskrivning}</div>

  <div class="section-header">
    <div class="section-icon">⚠️</div>
    <div class="section-title">Riskbedömning och skyddsåtgärder</div>
  </div>
  <table class="risk-table">
    <thead>
      <tr>
        <th style="width:20%;">Arbetsmoment</th>
        <th style="width:18%;">Risk</th>
        <th style="width:18%;">Konsekvens</th>
        <th style="width:44%;">Skyddsåtgärd</th>
      </tr>
    </thead>
    <tbody>${riskRowsHtml(d.risks)}</tbody>
  </table>

  <div class="section-header">
    <div class="section-icon">🦺</div>
    <div class="section-title">Personlig skyddsutrustning (PPE)</div>
  </div>
  <div class="ppe-container">${ppeHtml(d.ppe_items)}</div>

  <div class="section-header">
    <div class="section-icon">🛡️</div>
    <div class="section-title">Ansvar</div>
  </div>
  <div class="section-body">${d.ansvar_text}</div>

  <div class="section-header">
    <div class="section-icon">✍️</div>
    <div class="section-title">Godkännande</div>
  </div>
  <table class="approval-table">
    <tr>
      <td>
        <span class="field-label">Ansvarig arbetsledare:</span>
        <span class="field-value">${d.sign_ansvarig}</span>
      </td>
      <td>
        <span class="field-label">Datum:</span>
        <span class="field-value">${d.sign_datum}</span>
      </td>
      <td>
        <span class="field-label">Signatur:</span>
        ${signatureHtml(d)}
      </td>
    </tr>
  </table>

  <div class="footer">
    <span>🌐 ${d.company.website}</span>
    <span>📞 ${d.company.phone}</span>
    <span>✉ ${d.company.email}</span>
  </div>
</div>
</body>
</html>`;
}
