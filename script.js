const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);

// Hero: scan the sample lease and build the JSON field by field
const marks = [...document.querySelectorAll('mark')];
let timers = [];
function extract() {
  timers.forEach(clearTimeout); timers = [];
  marks.forEach(m => m.classList.remove('on'));
  $('paper').classList.remove('scan'); void $('paper').offsetWidth; $('paper').classList.add('scan');
  $('json').innerHTML = '{<span id="rows"></span>}';
  marks.forEach((m, i) => timers.push(setTimeout(() => {
    m.classList.add('on');
    const row = document.createElement('span');
    row.className = 'row';
    row.innerHTML = `<span class="k">"${m.dataset.k}"</span>: <span class="v">"${m.textContent}"</span>${i < marks.length - 1 ? ',' : ''}`;
    row.onmouseenter = () => m.classList.add('hot');
    row.onmouseleave = () => m.classList.remove('hot');
    $('rows').append(row);
  }, calm ? 0 : 350 + i * 420)));
}
$('replay').onclick = extract;
extract();

// Agent demo (made-up data)
const demos = [
  { q: 'Which city has the most active leases?',
    sql: "SELECT city, COUNT(*) AS leases\nFROM leases\nWHERE status = 'active'\nGROUP BY city\nORDER BY leases DESC\nLIMIT 3;",
    rows: [['Hyderabad', '128'], ['Bengaluru', '114'], ['Pune', '76']] },
  { q: 'What expires in the next 90 days?',
    sql: "SELECT tenant, end_date\nFROM leases\nWHERE end_date BETWEEN CURRENT_DATE\n  AND CURRENT_DATE + INTERVAL '90 days'\nORDER BY end_date;",
    rows: [['Blue Fern Studio', '12 Jan'], ['Kite Labs', '3 Feb'], ['Orchid Foods', '28 Feb']] },
  { q: 'Average rent per square foot by property type?',
    sql: "SELECT property_type,\n  ROUND(AVG(monthly_rent / area_sqft), 0) AS rent\nFROM leases\nGROUP BY property_type\nORDER BY rent DESC;",
    rows: [['Retail', '₹118'], ['Office', '₹82'], ['Warehouse', '₹27']] }
];
const steps = [...$('pipe').children];
let run = 0;
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
async function ask(d, button) {
  const mine = ++run;
  [...$('qs').children].forEach(b => b.setAttribute('aria-pressed', b === button));
  steps.forEach(s => s.classList.remove('on'));
  $('sql').textContent = ''; $('answer').innerHTML = '';
  steps[0].classList.add('on'); await wait(500); if (mine !== run) return;
  steps[1].classList.add('on');
  for (let i = 0; i <= d.sql.length; i += calm ? d.sql.length : 3) {
    $('sql').textContent = d.sql.slice(0, i); await wait(14); if (mine !== run) return;
  }
  $('sql').textContent = d.sql;
  steps[2].classList.add('on'); await wait(600); if (mine !== run) return;
  steps[3].classList.add('on');
  $('answer').innerHTML = '<table>' + d.rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('') + '</table>';
}
demos.forEach(d => {
  const b = document.createElement('button');
  b.textContent = d.q; b.setAttribute('aria-pressed', 'false'); b.onclick = () => ask(d, b);
  $('qs').append(b);
});

// Stack filter
const D = 'Documents', A = 'Agents', B = 'Backend', C = 'Cloud', W = 'Web';
const tools = { Python: [D, A, B], SQL: [A, B], FastAPI: [D, B], 'REST APIs': [B], Pandas: [D, B], PostgreSQL: [A, B],
  'Azure OpenAI': [D, A], 'GPT-4o / 4.1 / 5.1': [D, A], 'Claude Sonnet and Opus': [A], 'Gemini 2.5': [D], 'Llama 3': [D],
  RAG: [D], ChromaDB: [D], PGVector: [D], Pinecone: [D], Elasticsearch: [D], LangChain: [D, A], LangSmith: [A],
  MCP: [A], 'Palantir Foundry': [A], AWS: [C], Docker: [C, B], Terraform: [C], Git: [B, C],
  'Claude Code': [B], 'GitHub Copilot': [B], Codex: [B],
  'Next.js': [W], React: [W], TypeScript: [W], JavaScript: [W], 'Tailwind CSS': [W], Supabase: [W, B], 'Sanity CMS': [W] };
for (const name in tools) { const li = document.createElement('li'); li.textContent = name; $('chips').append(li); }
['Everything', D, A, B, C, W].forEach((f, i) => {
  const b = document.createElement('button');
  b.textContent = f; b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => {
    [...$('filters').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    [...$('chips').children].forEach(li => {
      const hit = tools[li.textContent].includes(f);
      li.classList.toggle('lit', hit); li.classList.toggle('off', !hit && f !== 'Everything');
    });
  };
  $('filters').append(b);
});

// Copy email
$('copy').onclick = async e => {
  try { await navigator.clipboard.writeText('rosy.tentu@gmail.com'); e.target.textContent = 'Email copied'; }
  catch { e.target.textContent = 'Select the address above to copy'; }
};
