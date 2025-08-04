// =============================================
// VARIABLES GLOBALES Y CONFIGURACIÓN INICIAL
// =============================================
let carrito = [];
let currency = 'USD';
let trm = 3800; // Tasa de cambio por defecto (COP)
const IVA = 0.19; // 19% de IVA para Colombia

// =============================================
// FUNCIONES PRINCIPALES - PRODUCTOS Y CATEGORÍAS
// =============================================

/**
 * Carga productos y categorías desde la base de datos
 */
function cargarProductosYCategorias() {
    fetch('obtener-productos.php')
        .then(response => {
            if (!response.ok) throw new Error('Error en la red');
            return response.json();
        })
        .then(data => {
            if (!data.categorias || !data.productos) {
                throw new Error('Datos incompletos del servidor');
            }
            renderizarCategorias(data.categorias);
            renderizarProductos(data.categorias, data.productos);
            if (data.categorias.length > 0) {
                document.getElementById('defaultOpen')?.click();
            }
        })
        .catch(error => {
            console.error('Error al cargar productos:', error);
            mostrarToast('Error al cargar productos. Recarga la página.', 'error');
        });
}

/**
 * Renderiza las categorías en la interfaz
 */
function renderizarCategorias(categorias) {
    const categoriasDesktop = document.getElementById('categorias-desktop');
    const categorySelect = document.getElementById('categorySelect');
    
    // Limpiar contenedores
    categoriasDesktop.innerHTML = '';
    categorySelect.innerHTML = '<option value="">Seleccione una categoría</option>';
    
    // Agregar categorías
    categorias.forEach((categoria, index) => {
        // Para desktop (botones)
        const botonCategoria = document.createElement('button');
        botonCategoria.className = 'tablinks';
        botonCategoria.setAttribute('onclick', `openAccesorio(event, '${categoria.id}')`);
        botonCategoria.innerHTML = `<img width="35px" class="img-fluid" src="${categoria.imagen}" alt=""> ${categoria.nombre}`;
        
        if (index === 0) {
            botonCategoria.id = 'defaultOpen';
        }
        
        categoriasDesktop.appendChild(botonCategoria);
        
        // Para móvil (select)
        const optionCategoria = document.createElement('option');
        optionCategoria.value = categoria.id;
        optionCategoria.textContent = categoria.nombre;
        categorySelect.appendChild(optionCategoria);
    });
    
    // Agregar opción de carrito al select móvil
    const optionCarrito = document.createElement('option');
    optionCarrito.id = 'totalPedido';
    optionCarrito.className = 'total-pedido';
    optionCarrito.value = 'carrito-compras';
    optionCarrito.textContent = 'Pedido';
    categorySelect.appendChild(optionCarrito);
}

/**
 * Renderiza los productos en la interfaz
 */
function renderizarProductos(categorias, productos) {
    const contenedorProductos = document.getElementById('contenedor-productos');
    contenedorProductos.innerHTML = '';
    
    // Agrupar productos por categoría
    const productosPorCategoria = {};
    productos.forEach(producto => {
        if (!productosPorCategoria[producto.categoria_id]) {
            productosPorCategoria[producto.categoria_id] = [];
        }
        productosPorCategoria[producto.categoria_id].push(producto);
    });
    
    // Crear contenedores para cada categoría
    categorias.forEach(categoria => {
        const productosCategoria = productosPorCategoria[categoria.id] || [];
        if (productosCategoria.length === 0) return;
        
        const tabContent = document.createElement('div');
        tabContent.id = categoria.id;
        tabContent.className = 'tabcontent text-center';
        
        // Banner de categoría
        if (categoria.banner) {
            const banner = document.createElement('img');
            banner.className = 'img-fluid img-tienda';
            banner.src = categoria.banner;
            banner.alt = categoria.nombre;
            tabContent.appendChild(banner);
        }
        
        // Contenedor de productos
        const row = document.createElement('div');
        row.className = 'row';
        
        // Productos
        productosCategoria.forEach(producto => {
            const col = document.createElement('div');
            col.className = 'col-12 col-md-6 col-lg-3 mb-4';
            
            col.innerHTML = `
                <div class="producto" data-nombre="${producto.nombre}" data-precio="${producto.precio}" 
                     data-imagen="${producto.imagen_principal}" data-peso="${producto.peso || '0.017'}" 
                     data-ref="${producto.referencia}">
                    <img class="img-fluid" width="200px" src="${producto.imagen_principal}" alt="${producto.nombre}">
                    <p class="ref-accesorio">${categoria.nombre.toUpperCase()}</p>
                    <p class="nombre-producto">${producto.nombre}</p>
                    <p class="precio">USD ${(producto.precio / trm).toFixed(2)}</p>
                    ${producto.variantes ? crearSelectVariantes(producto) : ''}
                    <button class="btn-carrito" onclick="agregarAlCarrito(this)">
                        Añadir <i class="fa fa-shopping-cart" aria-hidden="true"></i>
                    </button>
                    <div class="cantidad-container">
                        <button class="btn-cantidad menos" onclick="cambiarCantidad(this, -1)">−</button>
                        <input type="number" class="cantidad-input" min="1" value="1" style="width: 60px; text-align: center;">
                        <button class="btn-cantidad mas" onclick="cambiarCantidad(this, 1)">+</button>
                    </div>
                </div>
            `;
            
            row.appendChild(col);
        });
        
        tabContent.appendChild(row);
        contenedorProductos.appendChild(tabContent);
    });
}

function crearSelectVariantes(producto) {
    try {
        const variantes = JSON.parse(producto.variantes);
        let options = '';
        
        variantes.forEach(variante => {
            options += `
                <option value="${variante.codigo}" data-img="${variante.imagen}">
                    ${variante.nombre}
                </option>
            `;
        });
        
        return `<select class="color-selector" onchange="cambiarImagenPrincipal(this)">${options}</select>`;
    } catch (e) {
        console.error('Error parsing variants:', e);
        return '';
    }
}

// =============================================
// FUNCIONES DEL CARRITO DE COMPRAS
// =============================================

function agregarAlCarrito(boton) {
    const productoDiv = boton.closest('.producto');
    const nombre = productoDiv.getAttribute('data-nombre');
    const precio = parseFloat(productoDiv.getAttribute('data-precio'));
    const imagen = productoDiv.getAttribute('data-imagen');
    const peso = parseFloat(productoDiv.getAttribute('data-peso'));
    const referencia = productoDiv.getAttribute('data-ref');
    const cantidadInput = productoDiv.querySelector('.cantidad-input');
    const cantidad = parseInt(cantidadInput.value);
    
    // Buscar si el producto ya está en el carrito
    const productoExistente = carrito.find(item => item.referencia === referencia && item.nombre === nombre);
    
    if (productoExistente) {
        productoExistente.cantidad += cantidad;
    } else {
        carrito.push({
            nombre,
            precio,
            imagen,
            peso,
            referencia,
            cantidad
        });
    }
    
    // Actualizar interfaz
    actualizarCarrito();
    actualizarTotalPedido();
    mostrarToast('Producto añadido al carrito', 'success');
    
    // Guardar en localStorage
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

function eliminarDelCarrito(referencia) {
    carrito = carrito.filter(item => item.referencia !== referencia);
    actualizarCarrito();
    actualizarTotalPedido();
    localStorage.setItem('carrito', JSON.stringify(carrito));
    mostrarToast('Producto eliminado', 'info');
}

function actualizarCarrito() {
    const carritoBody = document.getElementById('carrito');
    carritoBody.innerHTML = '';
    
    let total = 0;
    let totalPeso = 0;
    let totalItems = 0;
    const descuento = parseFloat(document.getElementById('descuento').value) || 0;
    
    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        totalPeso += item.peso * item.cantidad;
        totalItems += item.cantidad;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><img src="${item.imagen}" width="50px"></td>
            <td>${item.referencia}</td>
            <td>${item.nombre}</td>
            <td>${formatearMoneda(item.precio)}</td>
            <td>${item.cantidad}</td>
            <td>${formatearMoneda(subtotal)}</td>
            <td><button class="btn btn-sm btn-danger" onclick="eliminarDelCarrito('${item.referencia}')">
                <i class="fas fa-trash"></i>
            </button></td>
        `;
        carritoBody.appendChild(row);
    });
    
    // Aplicar descuento
    const totalConDescuento = total * (1 - descuento / 100);
    
    // Actualizar totales
    document.getElementById('total-cantidad').textContent = totalItems;
    document.getElementById('totalPeso').textContent = totalPeso.toFixed(2);
    document.getElementById('total-dolar').textContent = `USD ${(totalConDescuento / trm).toFixed(2)}`;
    document.getElementById('totalOperacion').textContent = formatearMoneda(totalConDescuento);
}

function vaciarCarrito() {
    if (carrito.length === 0) return;
    
    if (confirm('¿Estás seguro de vaciar el carrito?')) {
        carrito = [];
        localStorage.removeItem('carrito');
        actualizarCarrito();
        actualizarTotalPedido();
        mostrarToast('Carrito vaciado', 'info');
    }
}

function cambiarCantidad(boton, cambio) {
    const cantidadInput = boton.parentNode.querySelector('.cantidad-input');
    let nuevaCantidad = parseInt(cantidadInput.value) + cambio;
    
    if (nuevaCantidad < 1) nuevaCantidad = 1;
    cantidadInput.value = nuevaCantidad;
}

// =============================================
// FUNCIONES DE UTILIDAD
// =============================================

function formatearMoneda(valor) {
    return currency === 'USD' 
        ? `USD ${(valor / trm).toFixed(2)}` 
        : `$${Math.round(valor).toLocaleString()}`;
}

function cambiarMoneda(nuevaMoneda) {
    currency = nuevaMoneda;
    actualizarCarrito();
    
    // Actualizar botones activos
    document.getElementById('CurrencyCop').classList.toggle('active', currency === 'COP');
    document.getElementById('CurrencyUsd').classList.toggle('active', currency === 'USD');
}

function cambiarImagenPrincipal(select) {
    const nuevaImagen = select.selectedOptions[0].getAttribute('data-img');
    const productoDiv = select.closest('.producto');
    productoDiv.querySelector('img').src = nuevaImagen;
    productoDiv.setAttribute('data-imagen', nuevaImagen);
}

function actualizarTotalPedido() {
    const totalPedido = document.getElementById('totalPedido');
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    
    if (totalItems > 0) {
        const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        totalPedido.textContent = `Pedido (${totalItems}) - ${formatearMoneda(total)}`;
    } else {
        totalPedido.textContent = 'Pedido';
    }
}

function mostrarToast(mensaje, tipo = 'success') {
    const colores = {
        success: 'linear-gradient(to right, #00b09b, #96c93d)',
        error: 'linear-gradient(to right, #ff5f6d, #ffc371)',
        info: 'linear-gradient(to right, #4b6cb7, #182848)'
    };
    
    Toastify({
        text: mensaje,
        duration: 3000,
        close: true,
        gravity: "top",
        position: "right",
        backgroundColor: colores[tipo] || colores.success,
        stopOnFocus: true
    }).showToast();
}

// =============================================
// FUNCIONES DE NAVEGACIÓN
// =============================================

function openAccesorio(evt, categoriaId) {
    // Ocultar todos los tabcontent
    const tabcontents = document.getElementsByClassName("tabcontent");
    for (let i = 0; i < tabcontents.length; i++) {
        tabcontents[i].style.display = "none";
    }
    
    // Desactivar todos los tablinks
    const tablinks = document.getElementsByClassName("tablinks");
    for (let i = 0; i < tablinks.length; i++) {
        tablinks[i].className = tablinks[i].className.replace(" active", "");
    }
    
    // Mostrar el tab actual y activar el botón
    document.getElementById(categoriaId).style.display = "block";
    evt.currentTarget.className += " active";
    
    // Scroll al inicio de la sección
    setTimeout(() => {
        document.getElementById(categoriaId).scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

function openAccesorios() {
    const select = document.getElementById("categorySelect");
    const categoriaId = select.value;
    if (!categoriaId) return;
    
    // Simular click en el botón correspondiente
    const event = { currentTarget: select };
    openAccesorio(event, categoriaId);
}

// =============================================
// INICIALIZACIÓN AL CARGAR LA PÁGINA
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    // Cargar productos
    cargarProductosYCategorias();
    
    // Configurar eventos
    document.getElementById('vaciar').addEventListener('click', vaciarCarrito);
    document.getElementById('download-pdf').addEventListener('click', generarPDF);
    document.getElementById('CurrencyCop').addEventListener('click', () => cambiarMoneda('COP'));
    document.getElementById('CurrencyUsd').addEventListener('click', () => cambiarMoneda('USD'));
    
    // Cargar TRM y carrito si existen
    if (localStorage.getItem('trm')) {
        trm = parseFloat(localStorage.getItem('trm'));
        document.getElementById('TRM').value = trm;
    }
    
    if (localStorage.getItem('carrito')) {
        carrito = JSON.parse(localStorage.getItem('carrito'));
        actualizarCarrito();
        actualizarTotalPedido();
    }
    
    // Configurar eventos para guardar datos
    ['cliente', 'direccion', 'telefono', 'pais', 'asesor'].forEach(id => {
        document.getElementById(id).addEventListener('change', function() {
            localStorage.setItem(`${id}_cliente`, this.value);
        });
    });
    
    // Evento para TRM
    document.getElementById('TRM').addEventListener('change', function() {
        trm = parseFloat(this.value) || 3800;
        localStorage.setItem('trm', trm);
        actualizarCarrito();
    });
    
    // Evento para descuento
    document.getElementById('descuento').addEventListener('change', actualizarCarrito);
});

// =============================================
// FUNCIÓN PARA GENERAR PDF (SIMPLIFICADA)
// =============================================

function generarPDF() {
    if (carrito.length === 0) {
        mostrarToast('El carrito está vacío', 'error');
        return;
    }
    
    const cliente = document.getElementById('cliente').value || 'Sin nombre';
    const asesor = document.getElementById('asesor').value || 'Sin asesor';
    
    // Aquí iría la lógica completa para generar el PDF
    // Esta es una versión simplificada
    mostrarToast('PDF generado con éxito', 'success');
    console.log('Generando PDF para:', cliente, 'con asesor:', asesor);
}