const contenedor = document.getElementById('contenedorArreglo');
const estadoTexto = document.getElementById('estadoAccion');
let arreglo = [55, 61, 70, 78, 85, 92, 100, 105, 112, 120, 134, 140]; // Inicial educativo
let comparaciones = 0;
const VELOCIDAD = 800; 

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

function renderizarArreglo() {
    contenedor.innerHTML = '';
    arreglo.forEach((val, i) => {
        const div = document.createElement('div');
        div.className = 'bloque';
        div.id = `bloque-${i}`;
        div.innerHTML = `<span>${val}</span><span class="indice">[${i}]</span>`;
        contenedor.appendChild(div);
    });
}

function resetEstilos() {
    comparaciones = 0;
    actualizarDashboard('-', '-', '-', '-');
    document.querySelectorAll('.bloque').forEach(b => {
        b.className = 'bloque'; 
    });
}

function marcarDescartados(inicio, fin) {
    for (let i = inicio; i <= fin; i++) {
        const b = document.getElementById(`bloque-${i}`);
        if(b) b.classList.add('descartado');
    }
}

function actualizarDashboard(estado, indice, comp, algo) {
    document.getElementById('resEstado').innerText = estado;
    document.getElementById('resIndice').innerText = indice;
    document.getElementById('resComp').innerText = comp;
    document.getElementById('resAlgo').innerText = algo;
}

async function lineal(obj) {
    for (let i = 0; i < arreglo.length; i++) {
        comparaciones++;
        const b = document.getElementById(`bloque-${i}`);
        b.classList.add('comparando');
        estadoTexto.innerText = `Comparando índice ${i}...`;
        await sleep(VELOCIDAD);
        
        if (arreglo[i] === obj) {
            b.classList.replace('comparando', 'encontrado');
            actualizarDashboard('Encontrado', i, comparaciones, 'Lineal');
            return;
        }
        b.classList.remove('comparando');
        b.classList.add('descartado');
    }
    actualizarDashboard('No Encontrado', 'N/A', comparaciones, 'Lineal');
}

async function binaria(obj, start = 0, end = arreglo.length - 1, origen = 'Binaria') {
    let l = start, r = end;
    marcarDescartados(0, l - 1);
    marcarDescartados(r + 1, arreglo.length - 1);

    while (l <= r) {
        let mid = Math.floor(l + (r - l) / 2);
        comparaciones++;
        const bMid = document.getElementById(`bloque-${mid}`);
        
        bMid.classList.remove('descartado');
        bMid.classList.add('comparando');
        estadoTexto.innerText = `Rango [${l}-${r}]. Analizando mitad: ${arreglo[mid]}`;
        await sleep(VELOCIDAD * 1.5);

        if (arreglo[mid] === obj) {
            bMid.classList.replace('comparando', 'encontrado');
            actualizarDashboard('Encontrado', mid, comparaciones, origen);
            estadoTexto.innerText = `¡Éxito!`;
            return mid;
        }

        bMid.classList.remove('comparando');
        bMid.classList.add('descartado');

        if (arreglo[mid] < obj) {
            marcarDescartados(l, mid);
            l = mid + 1;
        } else {
            marcarDescartados(mid, r);
            r = mid - 1;
        }
    }
    actualizarDashboard('No Encontrado', 'N/A', comparaciones, origen);
}

async function exponencial(obj) {
    if (arreglo[0] === obj) {
        comparaciones++;
        document.getElementById(`bloque-0`).classList.add('encontrado');
        actualizarDashboard('Encontrado', 0, comparaciones, 'Exponencial');
        return;
    }
    
    let i = 1;
    while (i < arreglo.length && arreglo[i] <= obj) {
        comparaciones++;
        const b = document.getElementById(`bloque-${i}`);
        b.classList.remove('descartado');
        b.classList.add('comparando');
        estadoTexto.innerText = `Salto Exponencial: índice ${i}`;
        await sleep(VELOCIDAD);
        b.classList.remove('comparando');
        i = i * 2;
    }
    
    let rangoFin = Math.min(i, arreglo.length - 1);
    let rangoInicio = Math.floor(i / 2);
    estadoTexto.innerText = `Rango encontrado: [${rangoInicio}-${rangoFin}]. Pasando a Binaria...`;
    await sleep(VELOCIDAD);
    
    await binaria(obj, rangoInicio, rangoFin, 'Exponencial');
}

async function interpolacion(obj) {
    let low = 0, high = arreglo.length - 1;

    while (low <= high && obj >= arreglo[low] && obj <= arreglo[high]) {
        if (low === high) {
            comparaciones++;
            if (arreglo[low] === obj) {
                document.getElementById(`bloque-${low}`).classList.add('encontrado');
                actualizarDashboard('Encontrado', low, comparaciones, 'Interpolación');
            }
            return;
        }

        let pos = low + Math.floor(((high - low) / (arreglo[high] - arreglo[low])) * (obj - arreglo[low]));
        comparaciones++;
        
        const bPos = document.getElementById(`bloque-${pos}`);
        bPos.classList.remove('descartado');
        bPos.classList.add('comparando');
        estadoTexto.innerText = `Sondeando índice estimado por fórmula: ${pos}`;
        await sleep(VELOCIDAD * 1.5);

        if (arreglo[pos] === obj) {
            bPos.classList.replace('comparando', 'encontrado');
            actualizarDashboard('Encontrado', pos, comparaciones, 'Interpolación');
            return;
        }

        bPos.classList.remove('comparando');
        bPos.classList.add('descartado');

        if (arreglo[pos] < obj) {
            marcarDescartados(low, pos);
            low = pos + 1;
        } else {
            marcarDescartados(pos, high);
            high = pos - 1;
        }
    }
    actualizarDashboard('No Encontrado', 'N/A', comparaciones, 'Interpolación');
}
document.getElementById('btnGenerar').addEventListener('click', () => {
    arreglo = Array.from({length: 50}, () => Math.floor(Math.random() * 200) + 1).sort((a,b) => a-b);
    renderizarArreglo();
    resetEstilos();
    estadoTexto.innerText = "Nuevos datos generados.";
});

document.getElementById('btnBuscar').addEventListener('click', async () => {
    const obj = parseInt(document.getElementById('valorObjetivo').value);
    const tipo = document.getElementById('tipoAlgoritmo').value;
    
    if(isNaN(obj)) return alert("Pon un número válido, mano.");
    
    document.getElementById('btnBuscar').disabled = true;
    resetEstilos();
    
    if(tipo === 'lineal') await lineal(obj);
    else if(tipo === 'binaria') await binaria(obj);
    else if(tipo === 'exponencial') await exponencial(obj);
    else if(tipo === 'interpolacion') await interpolacion(obj);
    agregarAlGrafico(tipo.toUpperCase(), comparaciones);
    document.getElementById('btnBuscar').disabled = false;
});
renderizarArreglo();
let miGrafico = null;
let historialNombres = [];
let historialComparaciones = [];

function agregarAlGrafico(nombreAlgoritmo, numComparaciones) {
    historialNombres.push(nombreAlgoritmo);
    historialComparaciones.push(numComparaciones);

    const ctx = document.getElementById('graficoComparativo').getContext('2d');

    if (miGrafico != null) {
        miGrafico.destroy();
    }

    miGrafico = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: historialNombres,
            datasets: [{
                label: 'Número de Comparaciones',
                data: historialComparaciones,
                backgroundColor: '#3a86ff',
                borderColor: '#e0e1dd',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#e0e1dd' },
                    grid: { color: '#415a77' }
                },
                x: {
                    ticks: { color: '#e0e1dd' },
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { labels: { color: '#e0e1dd' } }
            }
        }
    });
}