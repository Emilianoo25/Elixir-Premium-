document.addEventListener("DOMContentLoaded", () => {
  const carrito = document.querySelector("#carrito");
  const contadorResumen = document.querySelector("#contador-resumen");
  const btnFinalizar = document.querySelector("#btn-finalizar");
  const detalleCarrito = document.querySelector("#detalle-carrito");
  const listaItems = document.querySelector("#lista-items");
  const detalleTotal = document.querySelector("#detalle-total");
  const btnEnviarWhatsApp = document.querySelector("#btn-enviar-whatsapp");
  const btnArriba = document.querySelector("#btn-arriba");
  const modal = document.querySelector("#modal-confirmacion");
  const modalSi = document.querySelector("#modal-si");
  const modalNo = document.querySelector("#modal-no");

  // Datos del carrito: { nombre, precio, cantidad }
  let carritoData = [];

  // --- Actualizar DOM del carrito ---
  function actualizarCarrito() {
    listaItems.innerHTML = "";
    let total = 0;
    let totalItems = 0;

    carritoData.forEach((item, index) => {
      const li = document.createElement("li");

      const nombreSpan = document.createElement("span");
      nombreSpan.className = "nombre-item";
      nombreSpan.textContent = `${item.nombre}`;

      const qtySpan = document.createElement("span");
      qtySpan.textContent = `$${(item.precio).toLocaleString("es-AR")} x ${item.cantidad}`;

      const controls = document.createElement("div");
      controls.className = "controls";

      const btnMenos = document.createElement("button");
      btnMenos.className = "cantidad-btn";
      btnMenos.textContent = "-";
      btnMenos.addEventListener("click", () => {
        if (item.cantidad > 1) {
          item.cantidad--;
        } else {
          carritoData.splice(index, 1);
        }
        actualizarCarrito();
      });

      const btnMas = document.createElement("button");
      btnMas.className = "cantidad-btn";
      btnMas.textContent = "+";
      btnMas.addEventListener("click", () => {
        item.cantidad++;
        actualizarCarrito();
      });

      const btnQuitar = document.createElement("button");
      btnQuitar.className = "remove-btn";
      btnQuitar.textContent = "x";
      btnQuitar.addEventListener("click", () => {
        carritoData.splice(index, 1);
        actualizarCarrito();
      });

      controls.appendChild(btnMenos);
      controls.appendChild(btnMas);
      controls.appendChild(btnQuitar);

      li.appendChild(nombreSpan);
      li.appendChild(qtySpan);
      li.appendChild(controls);

      listaItems.appendChild(li);

      total += item.precio * item.cantidad;
      totalItems += item.cantidad;
    });

    contadorResumen.textContent = `${totalItems} ítems — $${total.toLocaleString("es-AR")}`;
    detalleTotal.textContent = `$${total.toLocaleString("es-AR")}`;

    // mostrar/ocultar carrito fijo y detalle
    if (totalItems > 0) {
      carrito.style.display = "flex";
    } else {
      carrito.style.display = "none";
      detalleCarrito.style.display = "none";
      modal.classList.add("oculto");
    }
  }

  // --- Agregar producto (usa data-producto / data-precio) ---
  document.querySelectorAll(".btn-agregar").forEach(boton => {
    boton.addEventListener("click", (e) => {
      const nombre = e.currentTarget.dataset.producto;
      const precio = parseInt(e.currentTarget.dataset.precio, 10);

      const existing = carritoData.find(p => p.nombre === nombre);
      if (existing) {
        existing.cantidad++;
      } else {
        carritoData.push({ nombre, precio, cantidad: 1 });
      }
      actualizarCarrito();
      mostrarToast(`${nombre} agregado al carrito ✔️`);
    });
  });

  // --- Tocar carrito: abre/cierra detalle ---
  carrito.addEventListener("click", (e) => {
    // Si clickeó el botón finalizar, no toggleear (ese botón tiene su propio handler)
    if (e.target && (e.target.id === "btn-finalizar" || e.target.closest("#btn-finalizar"))) {
      return;
    }
    // toggle detalle
    if (detalleCarrito.style.display === "block") {
      detalleCarrito.style.display = "none";
    } else {
      detalleCarrito.style.display = "block";
    }
  });

  // --- Botón finalizar: abrir modal de confirmación ---
  btnFinalizar.addEventListener("click", () => {
    // si carrito vacío, no hacer nada
    const totalItems = carritoData.reduce((acc, it) => acc + it.cantidad, 0);
    if (totalItems === 0) return;

    modal.classList.remove("oculto");
  });

  // --- Modal: No -> cerrar ---
  modalNo.addEventListener("click", () => {
    modal.classList.add("oculto");
  });

  // --- Modal: Si -> abrir WhatsApp con pedido ---
  modalSi.addEventListener("click", () => {
    enviarPedidoWhatsApp();
    modal.classList.add("oculto");
  });

  // --- Botón dentro del detalle: enviar (mismo comportamiento que confirmar) ---
  btnEnviarWhatsApp.addEventListener("click", () => {
    const totalItems = carritoData.reduce((acc, it) => acc + it.cantidad, 0);
    if (totalItems === 0) return;
    modal.classList.remove("oculto");
  });

  // --- Función que arma mensaje y abre WhatsApp ---
  function enviarPedidoWhatsApp() {
    if (carritoData.length === 0) return;
    const pedidoLines = carritoData.map(it => `${it.nombre} x${it.cantidad} - $${(it.precio * it.cantidad).toLocaleString("es-AR")}`);
    const total = carritoData.reduce((acc, it) => acc + it.precio * it.cantidad, 0);
    const mensaje = `Hola! Vengo de la pagina web y quiero hacer el siguiente pedido:%0A${pedidoLines.join("%0A")}%0A%0ATotal: $${total.toLocaleString("es-AR")}`;

    // ------ IMPORTANTE: reemplaza por el número del cliente en formato internacional ------
    // ejemplo Argentina: 5491122334455 (sin +, sin espacios)
    const numeroWhatsApp = "5491124640465";
    window.open(`https://wa.me/${numeroWhatsApp}?text=${mensaje}`, "_blank");
  }

  // --- Flechita subir ---
  window.addEventListener("scroll", () => {
    if (window.scrollY > 200) {
      btnArriba.classList.add("mostrar");
    } else {
      btnArriba.classList.remove("mostrar");
    }
  });

  btnArriba.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // --- Toast ---
  function mostrarToast(texto) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = texto;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 50);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 250);
    }, 1800);
  }

  // inicial
  actualizarCarrito();
});
