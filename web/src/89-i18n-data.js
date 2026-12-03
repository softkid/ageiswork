// ── i18n: default data in English ──
// Preset parts, milestone names, part templates and evidence snippets end up in what people save,
// so in the English UI they start out in English (02-i18n.js only translates what is rendered).
if (isEn()) {
  const en = (s) => (s ? t(s) : s);
  for (const p of Object.values(presets)) {
    p.name = en(p.name);
    p.desc = en(p.desc);
    p.parts = p.parts.map(en);
    p.milestones = p.milestones.map(([title, months]) => [en(title), months]);
  }
  for (const [id, list] of Object.entries(partTemplates)) partTemplates[id] = list.map(en);
  for (const id of Object.keys(partTemplateNames)) partTemplateNames[id] = en(partTemplateNames[id]);
  evidenceTemplates.splice(0, evidenceTemplates.length, ...evidenceTemplates.map(en));
}
