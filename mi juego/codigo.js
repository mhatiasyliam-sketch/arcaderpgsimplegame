const canvas = document.getElementById("pantallaJuego");
const ctx = canvas.getContext("2d");

// Ajuste automático para que ocupe el 95% de la pantalla sin desbordar
canvas.width = window.innerWidth * 0.95;
canvas.height = window.innerHeight * 0.90;

let juegoIniciado = false;
let juegoTerminado = false;
let tiendaAbierta = false;
let claseSeleccionada = "";

let jugador = {
    x: canvas.width / 2, y: canvas.height / 2, tamaño: 35, velocidad: 5,
    vidas: 3, vidasMax: 3, oro: 0, nivelDisparo: 1,
    daño: 1, cadenciaDisparo: 300, ultimoDisparo: 0, color: "#2ecc71"
};

let proyectiles = [];
let enemigos = [];
let monedas = [];
let particulas = [];
let textosFlotantes = [];

let oleada = 1;
let puntosOleada = 0;
let jefeActivo = false;
let tiempoUltimoEnemigo = 0;

let teclas = {};
window.addEventListener("keydown", (e) => {
    teclas[e.key] = true;
    if (e.key === "p" || e.key === "P") cambiarTienda();
    if (juegoTerminado && e.key === "Enter") reiniciarTodo();
});
window.addEventListener("keyup", (e) => teclas[e.key] = false);

function iniciarConClase(clase) {
    claseSeleccionada = clase;
    if (clase === "guerrero") {
        jugador.vidas = 6; jugador.vidasMax = 6;
        jugador.color = "#e67e22";
    } else if (clase === "mago") {
        jugador.nivelDisparo = 2;
        jugador.color = "#9b59b6";
    } else if (clase === "explorador") {
        jugador.velocidad = 8;
        jugador.color = "#f1c40f";
    }
    document.getElementById("setupMenu").style.display = "none";
    juegoIniciado = true;
    generarMoneda();
    actualizarLazoPrincipal();
}

function cambiarTienda() {
    if (!juegoTerminado && juegoIniciado) {
        tiendaAbierta = !tiendaAbierta;
    }
}

function comprarMejora(opcion) {
    if (opcion === 1 && jugador.oro >= 10) {
        jugador.oro -= 10; jugador.vidasMax++; jugador.vidas++;
        crearTextoFlotante("+1 VIDA MAX", jugador.x, jugador.y, "#2ecc71");
    } else if (opcion === 2 && jugador.oro >= 15) {
        jugador.oro -= 15; jugador.daño += 1;
        crearTextoFlotante("+DAÑO", jugador.x, jugador.y, "#e74c3c");
    } else if (opcion === 3 && jugador.oro >= 25 && jugador.nivelDisparo < 3) {
        jugador.oro -= 25; jugador.nivelDisparo++;
        crearTextoFlotante("DISPARO UP", jugador.x, jugador.y, "#3498db");
    }
}

function generarMoneda() {
    monedas.push({
        x: Math.random() * (canvas.width - 60) + 30,
        y: Math.random() * (canvas.height - 60) + 30,
        tamaño: 10, valor: 1 + Math.floor(oleada / 2)
    });
}

function spawnEnemigo() {
    if (jefeActivo) return;

    let x = Math.random() > 0.5 ? -40 : canvas.width + 40;
    let y = Math.random() * canvas.height;
    let tipo = Math.random();
    let hp = 1 + Math.floor(oleada * 0.5);
    let vel = 1.5 + (oleada * 0.1);
    let col = "#e74c3c";
    let tam = 30;

    if (tipo > 0.75) {
        hp *= 3; vel *= 0.6; tam = 45; col = "#c0392b";
    } else if (tipo > 0.5) {
        hp *= 0.5; vel *= 1.8; tam = 22; col = "#e67e22";
    }

    enemigos.push({ x: x, y: y, tamaño: tam, vida: hp, vidaMax: hp, velocidad: vel, color: col, esJefe: false });
}

function spawnJefe() {
    jefeActivo = true;
    enemigos.push({
        x: canvas.width / 2, y: -100, tamaño: 80,
        vida: 15 + (oleada * 10), vidaMax: 15 + (oleada * 10),
        velocidad: 1, color: "#8e44ad", esJefe: true
    });
    crearTextoFlotante("ALERTA JEFE", canvas.width/2, 200, "#9b59b6");
}

function crearExplosion(x, y, color) {
    for (let i = 0; i < 15; i++) {
        particulas.push({
            x: x, y: y,
            vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8,
            radio: Math.random() * 4 + 1, vida: 30, color: color
        });
    }
}

function crearTextoFlotante(txt, x, y, color) {
    textosFlotantes.push({ texto: txt, x: x, y: y, vy: -1, vida: 40, color: color });
}

function disparar() {
    let tiempo = Date.now();
    if (tiempo - jugador.ultimoDisparo < jugador.cadenciaDisparo) return;
    jugador.ultimoDisparo = tiempo;

    if (jugador.nivelDisparo === 1) {
        proyectiles.push({ x: jugador.x + jugador.tamaño/2, y: jugador.y, vy: -8, vx: 0 });
    } else if (jugador.nivelDisparo === 2) {
        proyectiles.push({ x: jugador.x, y: jugador.y, vy: -8, vx: -1 });
        proyectiles.push({ x: jugador.x + jugador.tamaño, y: jugador.y, vy: -8, vx: 1 });
    } else {
        proyectiles.push({ x: jugador.x + jugador.tamaño/2, y: jugador.y, vy: -9, vx: 0 });
        proyectiles.push({ x: jugador.x, y: jugador.y, vy: -8, vx: -2 });
        proyectiles.push({ x: jugador.x + jugador.tamaño, y: jugador.y, vy: -8, vx: 2 });
    }
}

function actualizarLazoPrincipal() {
    if (!juegoIniciado) return;

    if (!juegoTerminado && !tiendaAbierta) {
        if (teclas["ArrowLeft"] || teclas["a"] || teclas["A"]) jugador.x -= jugador.velocidad;
        if (teclas["ArrowRight"] || teclas["d"] || teclas["D"]) jugador.x += jugador.velocidad;
        if (teclas["ArrowUp"] || teclas["w"] || teclas["W"]) jugador.y -= jugador.velocidad;
        if (teclas["ArrowDown"] || teclas["s"] || teclas["S"]) jugador.y += jugador.velocidad;
        if (teclas[" "]) disparar();

        if (jugador.x < 0) jugador.x = 0;
        if (jugador.x > canvas.width - jugador.tamaño) jugador.x = canvas.width - jugador.tamaño;
        if (jugador.y < 0) jugador.y = 0;
        if (jugador.y > canvas.height - jugador.tamaño) jugador.y = canvas.height - jugador.tamaño;

        let ahora = Date.now();
        if (ahora - tiempoUltimoEnemigo > Math.max(800, 3000 - (oleada * 200))) {
            spawnEnemigo();
            tiempoUltimoEnemigo = ahora;
        }

        for (let i = proyectiles.length - 1; i >= 0; i--) {
            proyectiles[i].x += proyectiles[i].vx;
            proyectiles[i].y += proyectiles[i].vy;
            if (proyectiles[i].y < 0 || proyectiles[i].x < 0 || proyectiles[i].x > canvas.width) {
                proyectiles.splice(i, 1);
            }
        }

        let centroJugadorX = jugador.x + jugador.tamaño / 2;
        let centroJugadorY = jugador.y + jugador.tamaño / 2;

        for (let i = enemigos.length - 1; i >= 0; i--) {
            let e = enemigos[i];
            let diffX = centroJugadorX - (e.x + e.tamaño/2);
            let diffY = centroJugadorY - (e.y + e.tamaño/2);
            let dist = Math.sqrt(diffX*diffX + diffY*diffY) || 1;
            
            e.x += (diffX / dist) * e.velocidad;
            e.y += (diffY / dist) * e.velocidad;

            if (jugador.x < e.x + e.tamaño && jugador.x + jugador.tamaño > e.x &&
                jugador.y < e.y + e.tamaño && jugador.y + jugador.tamaño > e.y) {
                jugador.vidas -= e.esJefe ? 2 : 1;
                crearExplosion(e.x + e.tamaño/2, e.y + e.tamaño/2, "#ff3333");
                enemigos.splice(i, 1);
                if (e.esJefe) jefeActivo = false;
                if (jugador.vidas <= 0) juegoTerminado = true;
                continue;
            }

            for (let j = proyectiles.length - 1; j >= 0; j--) {
                let p = proyectiles[j];
                if (p.x > e.x && p.x < e.x + e.tamaño && p.y > e.y && p.y < e.y + e.tamaño) {
                    e.vida -= jugador.daño;
                    proyectiles.splice(j, 1);
                    crearExplosion(p.x, p.y, "#f39c12");

                    if (e.vida <= 0) {
                        crearExplosion(e.x + e.tamaño/2, e.y + e.tamaño/2, e.color);
                        if (e.esJefe) {
                            jefeActivo = false;
                            jugador.oro += 15;
                            oleada++; puntosOleada = 0;
                            crearTextoFlotante("OLEADA OK", canvas.width/2, 300, "#2ecc71");
                        } else {
                            puntosOleada++;
                            if (puntosOleada >= 10 && !jefeActivo) spawnJefe();
                        }
                        enemigos.splice(i, 1);
                        break;
                    }
                }
            }
        }

        for (let i = monedas.length - 1; i >= 0; i--) {
            let m = monedas[i];
            let dX = centroJugadorX - m.x;
            let dY = centroJugadorY - m.y;
            if (Math.sqrt(dX*dX + dY*dY) < (jugador.tamaño/2) + m.tamaño) {
                jugador.oro += m.valor;
                crearTextoFlotante("+" + m.valor + " ORO", m.x, m.y, "#f1c40f");
                monedas.splice(i, 1);
                generarMoneda();
            }
        }

        particulas.forEach((p, idx) => { p.x += p.vx; p.y += p.vy; p.vida--; if(p.vida<=0) particulas.splice(idx,1); });
        textosFlotantes.forEach((t, idx) => { t.y += t.vy; t.vida--; if(t.vida<=0) textosFlotantes.splice(idx,1); });
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    monedas.forEach(m => {
        ctx.beginPath(); ctx.arc(m.x, m.y, m.tamaño, 0, Math.PI*2);
        ctx.fillStyle = "#f1c40f"; ctx.fill(); ctx.closePath();
    });

    ctx.fillStyle = "#3498db";
    proyectiles.forEach(p => ctx.fillRect(p.x - 3, p.y, 6, 12));

    enemigos.forEach(e => {
        ctx.fillStyle = e.color; ctx.fillRect(e.x, e.y, e.tamaño, e.tamaño);
        ctx.fillStyle = "#555"; ctx.fillRect(e.x, e.y - 10, e.tamaño, 4);
        ctx.fillStyle = "#e74c3c"; ctx.fillRect(e.x, e.y - 10, (e.vida / e.vidaMax) * e.tamaño, 4);
    });

    ctx.fillStyle = jugador.color;
    ctx.fillRect(jugador.x, jugador.y, jugador.tamaño, jugador.tamaño);

    particulas.forEach(p => {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.radio, 0, Math.PI*2); ctx.fillStyle = p.color; ctx.fill();
    });

    ctx.fillStyle = "rgba(0, 0, 0, 0.6)"; ctx.fillRect(0, 0, canvas.width, 60);
    ctx.fillStyle = "#fff"; ctx.font = "bold 15px Arial";
    ctx.fillText("CLASE: " + claseSeleccionada.toUpperCase(), 20, 35);
    ctx.fillText("ORO: 💰" + jugador.oro, 180, 35);
    ctx.fillText("OLEADA: " + oleada, 320, 35);
ctx.fillText("VIDAS: " + "❤️".repeat(jugador.vidas), canvas.width - 180, 35);textosFlotantes.forEach(t => {ctx.fillStyle = t.color; ctx.font = "bold 14px Arial"; ctx.fillText(t.texto, t.x, t.y);});if (tiendaAbierta) {ctx.fillStyle = "rgba(10, 10, 30, 0.85)"; ctx.fillRect(0, 0, canvas.width, canvas.height);ctx.fillStyle = "#fff"; ctx.font = "26px Arial"; ctx.fillText("=== TIENDA ===", canvas.width/2 - 100, canvas.height/2 - 120);ctx.font = "16px Arial";ctx.fillText("Presiona número para comprar:", canvas.width/2 - 130, canvas.height/2 - 70);ctx.fillText(" +1 Vida -------- 💰10 Oro (Tecla 1)", canvas.width/2 - 130, canvas.height/2 - 20);ctx.fillText(" +1 Daño -------- 💰15 Oro (Tecla 2)", canvas.width/2 - 130, canvas.height/2 + 20);ctx.fillText(" Up Disparo ----- 💰25 Oro (Tecla 3)", canvas.width/2 - 130, canvas.height/2 + 60);ctx.fillStyle = "#f1c40f"; ctx.fillText("Tu oro: 💰" + jugador.oro, canvas.width/2 - 40, canvas.height/2 + 110);if (teclas["1"]) { comprarMejora(1); teclas["1"] = false; }if (teclas["2"]) { comprarMejora(2); teclas["2"] = false; }if (teclas["3"]) { comprarMejora(3); teclas["3"] = false; }}if (juegoTerminado) {ctx.fillStyle = "rgba(0, 0, 0, 0.85)"; ctx.fillRect(0, 0, canvas.width, canvas.height);ctx.fillStyle = "#e74c3c"; ctx.font = "bold 45px Arial"; ctx.fillText("GAME OVER", canvas.width/2 - 130, canvas.height/2 - 30);ctx.fillStyle = "#fff"; ctx.font = "20px Arial";ctx.fillText("Oleada alcanzada: " + oleada, canvas.width/2 - 90, canvas.height/2 + 20);ctx.fillText("ENTER para reiniciar", canvas.width/2 - 90, canvas.height/2 + 70);return;}requestAnimationFrame(actualizarLazoPrincipal);}function reiniciarTodo() {jugador = { x: canvas.width / 2, y: canvas.height / 2, tamaño: 35, velocidad: 5, vidas: 3, vidasMax: 3, oro: 0, nivelDisparo: 1, daño: 1, cadenciaDisparo: 300, ultimoDisparo: 0, color: "#2ecc71" };proyectiles = []; enemigos = []; monedas = []; particulas = []; textosFlotantes = [];oleada = 1; puntosOleada = 0; jefeActivo = false; juegoTerminado = false; tiendaAbierta = false;document.getElementById("setupMenu").style.display = "block";juegoIniciado = false;}