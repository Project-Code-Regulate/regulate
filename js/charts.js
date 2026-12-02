const API = 'http://127.0.0.1:8001';

const BLUE = '#5aaabb';
const PURPLE = '#a882ab';
const GRID = '#cce6ec';

const LINE_COLORS = {
    mood_score: PURPLE,
    stress_score: '#ccaa6a'
};

window.onload = async () => {
    const entries = await fetchEntries();

    document.querySelectorAll('.chart-panel').forEach(panel => {
        const metric = panel.dataset.metric;
        const chart = createChart(panel.querySelector('canvas'), panel.dataset.title, metric);

        chart.data.labels = entries.map(e => formatDate(e.created_at));
        chart.data.datasets[0].data = entries.map(e => e[metric]);
        chart.update();

        panel.querySelector('.empty-msg').hidden = entries.length > 0;
    });
};

async function fetchEntries() {
    try {
        const res = await fetch(`${API}/charts/trends`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } catch (err) {
        console.error('Could not load chart data:', err);
        return [];
    }
}

function createChart(canvas, title, metric) {
    const axisTitle = { display: true, color: BLUE, font: { size: 22, family: 'Chiron GoRound TC' } };
    const ticks = { color: BLUE, font: { weight: 'bold' } };

    return new Chart(canvas, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: title,
                data: [],
                borderWidth: 4,
                pointRadius: 4,
                tension: 0,
                borderColor: LINE_COLORS[metric],
                pointBackgroundColor: LINE_COLORS[metric],
                pointBorderColor: 'transparent'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: {
                    title: { ...axisTitle, text: 'Time' },
                    ticks,
                    grid: { color: GRID },
                    border: { color: BLUE, width: 4 }
                },
                y: {
                    min: 0,
                    max: 100,
                    title: { ...axisTitle, text: title, color: BLUE },
                    ticks: { ...ticks, stepSize: 20 },
                    grid: { color: GRID },
                    border: { color: BLUE, width: 4 }
                }
            }
        }
    });
}

function formatDate(iso) {
    const d = new Date(iso);
    return `${d.getMonth() + 1}/${d.getDate()}/${String(d.getFullYear()).slice(2)}`;
}
