const $ = id => document.getElementById(id);
  let notas = [];
  try { notas = JSON.parse(localStorage.getItem("notas")) || []; } catch (e) {}

  function guardar() {
    try { localStorage.setItem("notas", JSON.stringify(notas)); } catch (e) {}
    mostrar();
  }

  function boton(texto, accion) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = texto;
    b.onclick = accion;
    return b;
  }

  function mostrar() {
    $("lista").innerHTML = "";
    notas.forEach((n, i) => {
      const li = document.createElement("li");
      if (n.hecho) li.className = "hecho";
      const p = document.createElement("p");
      p.textContent = n.texto;
      const f = document.createElement("small");
      f.textContent = n.fecha ? "Para el " + n.fecha.split("-").reverse().join("/") : "Sin fecha";
      const acciones = document.createElement("div");
      acciones.className = "acciones";
      acciones.append(
        boton(n.hecho ? "Reabrir" : "Completar", () => { n.hecho = !n.hecho; guardar(); }),
        boton("Eliminar", () => { notas.splice(i, 1); guardar(); })
      );
      li.append(p, f, acciones);
      $("lista").append(li);
    });
    const pendientes = notas.filter(n => !n.hecho).length;
    $("contador").textContent = notas.length
      ? "Pendientes: " + pendientes + " de " + notas.length
      : "Aún no hay recordatorios. Escribe el primero arriba.";
  }

  $("formulario").onsubmit = e => {
    e.preventDefault();
    const texto = $("texto").value.trim();
    if (!texto) return;
    notas.push({ texto, fecha: $("fecha").value, hecho: false });
    e.target.reset();
    guardar();
  };

  mostrar();