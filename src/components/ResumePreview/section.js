export const BUILT_IN = [
  { key: "summary", label: "Summary" },
  { key: "skills", label: "Skills" },
  { key: "experience", label: "Experience" },
  { key: "projects", label: "Projects" },
  { key: "education", label: "Education" },
];

// Saved order first, then any section not in it yet (so old resumes still work)
export const getOrder = (data) => {
  const all = [
    ...BUILT_IN.map((s) => s.key),
    ...(data.customSections || []).map((s) => s.key),
  ];
  const saved = [...new Set(data.sectionOrder || [])].filter((k) =>
    all.includes(k),
  );
  const rest = all.filter((k) => !saved.includes(k));
  return [...saved, ...rest];
};
