const form = document.querySelector("#submission-form");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const file = data.get("paper");
    if (!file || !file.name) return;
    const allowed = /\.(pdf|docx)$/i.test(file.name);
    if (!allowed) {
      document.querySelector("#form-message").textContent = "Please choose a PDF or DOCX file.";
      return;
    }
    const record = {
      id: Date.now(),
      title: data.get("title"),
      representative: data.get("representative"),
      email: data.get("email"),
      department: data.get("department"),
      coResearchers: data.get("coResearchers"),
      abstract: data.get("abstract"),
      fileName: file.name,
      status: "Received",
      submittedAt: new Date().toISOString()
    };
    const records = JSON.parse(localStorage.getItem("researchGalaDemo") || "[]");
    records.push(record);
    localStorage.setItem("researchGalaDemo", JSON.stringify(records));
    document.querySelector("#form-message").textContent =
      "Demo submission saved in this browser only. The actual file was NOT uploaded. Do not use real participant data yet.";
    form.reset();
  });
}

const rows = document.querySelector("#submission-rows");
if (rows) {
  const samples = [
    {title:"Digital Payment Adoption Among Micro-Retailers", representative:"Sample Researcher A", department:"Business and Accountancy", status:"Under review"},
    {title:"Student Study Habits and Academic Time Management", representative:"Sample Researcher B", department:"Education", status:"Approved"},
    {title:"Community Waste Segregation Practices", representative:"Sample Researcher C", department:"Social Sciences", status:"Under review"}
  ];
  const saved = JSON.parse(localStorage.getItem("researchGalaDemo") || "[]");
  const all = [...samples, ...saved];
  document.querySelector("#submission-count").textContent = all.length;
  rows.innerHTML = all.map(item => `<tr><td>${escapeHtml(item.title)}</td><td>${escapeHtml(item.representative)}</td><td>${escapeHtml(item.department)}</td><td><span class="status">${escapeHtml(item.status || "Received")}</span></td></tr>`).join("");
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
