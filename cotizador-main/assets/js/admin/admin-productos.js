document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const productoForm = document.getElementById('producto-form');
    const tablaProductos = document.getElementById('tabla-productos');
    const buscarProducto = document.getElementById('buscar-producto');
    const btnBuscar = document.getElementById('btn-buscar');
    const btnNuevaCategoria = document.getElementById('btn-nueva-categoria');
    const btnGuardarCategoria = document.getElementById('btn-guardar-categoria');
    const modalCategoria = new bootstrap.Modal(document.getElementById('modal-categoria'));
    const generarSkuBtn = document.getElementById('generar-sku');
    const skuInput = document.getElementById('sku');
    const imagenInput = document.getElementById('imagen');
    const imagenPreview = document.getElementById('imagen-preview');

    // Variables globales
    let productos = [];
    let categorias = [];
    let modoEdicion = false;
    let productoActualId = null;

    // Inicializar la aplicación
    init();

    // Funciones principales
    function init() {
        cargarCategorias();
        cargarProductos();
        setupEventListeners();
    }

    function setupEventListeners() {
        // Formulario de producto
        productoForm.addEventListener('submit', manejarEnvioFormulario);

        // Generar SKU
        generarSkuBtn.addEventListener('click', generarSKU);

        // Auto-formatear SKU
        skuInput.addEventListener('input', function() {
            this.value = this.value.toUpperCase().replace(/[^A-Z0-9\-]/g, '');
            actualizarSkuPreview();
        });

        // Previsualización de imagen
        imagenInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    imagenPreview.innerHTML = `<img src="${e.target.result}" class="img-thumbnail" style="max-height: 100px;">`;
                }
                reader.readAsDataURL(file);
            } else {
                imagenPreview.innerHTML = '';
            }
        });

        // Búsqueda de productos
        btnBuscar.addEventListener('click', buscarProductos);
        buscarProducto.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') buscarProductos();
        });

        // Categorías
        btnNuevaCategoria.addEventListener('click', function() {
            document.getElementById('nombre-categoria').value = '';
            modalCategoria.show();
        });

        btnGuardarCategoria.addEventListener('click', guardarCategoria);
    }

    // Funciones para SKU
    function generarSKU() {
        const prefix = 'PROD-';
        const randomNum = Math.floor(100 + Math.random() * 900);
        skuInput.value = prefix + randomNum;
        actualizarSkuPreview();
    }

    function actualizarSkuPreview() {
        const sku = skuInput.value;
        document.getElementById('sku-preview').textContent = sku ? `SKU: ${sku}` : '';
    }

    // Funciones para productos
async function cargarProductos() {
    try {
        mostrarCargando(true);
        
        const response = await fetch('obtener-productos.php');
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Error ${response.status}: ${errorText}`);
        }
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Respuesta no JSON:', text);
            throw new Error('El servidor respondió con un formato inesperado');
        }
        
        const result = await response.json();
        
        // Manejar diferentes formatos de respuesta
        let productosArray = [];
        
        if (Array.isArray(result)) {
            // Caso 1: La respuesta es directamente un array
            productosArray = result;
        } 
        else if (result.data && Array.isArray(result.data.productos)) {
            // Caso 2: Estructura esperada {data: {productos: [...]}}
            productosArray = result.data.productos;
        }
        else if (result.productos && Array.isArray(result.productos)) {
            // Caso 3: Estructura alternativa {productos: [...]}
            productosArray = result.productos;
        }
        else {
            throw new Error('Formato de respuesta no reconocido');
        }
        
        productos = productosArray;
        renderizarProductos(productos);
        
    } catch (error) {
        console.error('Error en cargarProductos:', error);
        mostrarAlerta(`Error al cargar productos: ${error.message}`, 'danger');
        
        tablaProductos.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-danger py-4">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    ${error.message}
                    <button class="btn btn-sm btn-outline-secondary ms-3" onclick="cargarProductos()">
                        <i class="fas fa-sync-alt"></i> Reintentar
                    </button>
                </td>
            </tr>
        `;
    } finally {
        mostrarCargando(false);
    }
    console.log("Respuesta cruda:", await response.text());
const result = await response.json();
console.log("Respuesta parseada:", result);
}

// Función auxiliar para mostrar/ocultar estado de carga
function mostrarCargando(mostrar) {
    const loader = document.getElementById('loader-productos') || 
                  document.createElement('div');
    loader.id = 'loader-productos';
    loader.className = 'text-center my-4';
    loader.innerHTML = `
        <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Cargando...</span>
        </div>
        <p class="mt-2">Cargando productos...</p>
    `;
    
    if (mostrar) {
        tablaProductos.innerHTML = '';
        tablaProductos.parentNode.insertBefore(loader, tablaProductos);
    } else {
        if (loader.parentNode) {
            loader.parentNode.removeChild(loader);
        }
    }
}
    async function buscarProductos() {
        const termino = buscarProducto.value.trim();
        if (!termino) return cargarProductos();

        try {
            const response = await fetch(`buscar-productos.php?q=${encodeURIComponent(termino)}`);
            const resultados = await response.json();
            renderizarProductos(resultados);
        } catch (error) {
            console.error('Error al buscar productos:', error);
            mostrarAlerta('Error al buscar productos', 'danger');
        }
    }

    function renderizarProductos(productos) {
        tablaProductos.innerHTML = productos.map(producto => `
            <tr data-id="${producto.id}">
                <td>${producto.codigo || 'N/A'}</td>
                <td>${producto.nombre}</td>
                <td>$${producto.precio.toFixed(2)}</td>
                <td>${obtenerNombreCategoria(producto.categoria_id)}</td>
                <td>
                    <button class="btn btn-sm btn-warning editar-producto" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger eliminar-producto" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        // Agregar eventos a los botones
        document.querySelectorAll('.editar-producto').forEach(btn => {
            btn.addEventListener('click', cargarProductoParaEdicion);
        });

        document.querySelectorAll('.eliminar-producto').forEach(btn => {
            btn.addEventListener('click', confirmarEliminarProducto);
        });
    }

    function obtenerNombreCategoria(categoriaId) {
        const categoria = categorias.find(c => c.id == categoriaId);
        return categoria ? categoria.nombre : 'Desconocida';
    }

    async function cargarProductoParaEdicion(e) {
        const fila = e.target.closest('tr');
        const productoId = fila.dataset.id;
        const producto = productos.find(p => p.id == productoId);

        if (!producto) return;

        productoActualId = productoId;
        modoEdicion = true;

        // Llenar formulario
        document.getElementById('form-title').textContent = 'Editar Producto';
        document.getElementById('producto-id').value = producto.id;
        skuInput.value = producto.codigo || '';
        document.getElementById('nombre').value = producto.nombre;
        document.getElementById('descripcion').value = producto.descripcion || '';
        document.getElementById('precio').value = producto.precio;
        document.getElementById('categoria').value = producto.categoria_id;

        // Mostrar imagen actual si existe
        if (producto.imagen) {
            imagenPreview.innerHTML = producto.imagen ? 
                `<img src="uploads/${producto.imagen}" class="img-thumbnail" style="max-height: 100px;">` : '';
        }

        actualizarSkuPreview();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

// /assets/js/admin/admin-productos.js
async function manejarEnvioFormulario(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

        const formData = new FormData(form);
        const response = await fetch('../admin/admin-productos.php', {
            method: 'POST',
            body: formData
        });

        const text = await response.text();
        let data;
        
        try {
            data = JSON.parse(text);
        } catch {
            throw new Error(`Respuesta inválida: ${text.substring(0, 100)}...`);
        }

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Error en la operación');
        }

        mostrarAlerta('Producto guardado correctamente', 'success');
        form.reset();
        
    } catch (error) {
        console.error('Error:', error);
        mostrarAlerta(error.message, 'danger');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar';
    }
}

// Función auxiliar para mostrar alertas
function mostrarAlerta(mensaje, tipo) {
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo} alert-dismissible fade show`;
    alerta.innerHTML = `
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.querySelector('#alert-container').appendChild(alerta);
    setTimeout(() => alerta.remove(), 5000);
}

    function resetearFormulario() {
        productoForm.reset();
        document.getElementById('form-title').textContent = 'Agregar Producto';
        document.getElementById('producto-id').value = '';
        imagenPreview.innerHTML = '';
        modoEdicion = false;
        productoActualId = null;
        actualizarSkuPreview();
    }

    async function confirmarEliminarProducto(e) {
        const fila = e.target.closest('tr');
        const productoId = fila.dataset.id;

        if (confirm('¿Estás seguro de eliminar este producto?')) {
            try {
                const response = await fetch(`eliminar-producto.php?id=${productoId}`, {
                    method: 'DELETE'
                });

                const data = await response.json();

                if (data.success) {
                    mostrarAlerta('Producto eliminado correctamente', 'success');
                    cargarProductos();
                } else {
                    mostrarAlerta(data.error || 'Error al eliminar el producto', 'danger');
                }
            } catch (error) {
                console.error('Error:', error);
                mostrarAlerta('Error de conexión', 'danger');
            }
        }
    }

    // Funciones para categorías
 async function cargarCategorias() {
    try {
        const response = await fetch('../admin/obtener-categorias.php');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            throw new Error(`Expected JSON but got: ${text.substring(0, 100)}...`);
        }
        
        const result = await response.json();
        
        // Verificar estructura de respuesta
        if (Array.isArray(result)) {
            categorias = result;
        } else if (result.data && Array.isArray(result.data.categorias)) {
            categorias = result.data.categorias;
        } else if (result.categorias && Array.isArray(result.categorias)) {
            categorias = result.categorias;
        } else {
            throw new Error('Formato de respuesta no reconocido');
        }
        
        renderizarCategorias();
    } catch (error) {
        console.error('Error al cargar categorías:', error);
        mostrarAlerta(`Error al cargar categorías: ${error.message}`, 'danger');
    }
}

    function renderizarCategorias() {
        const select = document.getElementById('categoria');
        select.innerHTML = '<option value="">Seleccionar categoría</option>' + 
            categorias.map(cat => 
                `<option value="${cat.id}">${cat.nombre}</option>`
            ).join('');
    }

async function guardarCategoria() {
    const nombre = document.getElementById('nombre-categoria').value.trim();
    const modal = bootstrap.Modal.getInstance(document.getElementById('modal-categoria'));

    if (!nombre) {
        mostrarAlerta('El nombre de la categoría es obligatorio', 'warning');
        return;
    }

    try {
        const response = await fetch('../admin/guardar-categoria.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ nombre })
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || 'Error al guardar categoría');
        }

        mostrarAlerta('Categoría creada correctamente', 'success');
        modal.hide();
        await cargarCategorias(); // Recargar categorías después de crear una nueva
        
    } catch (error) {
        console.error('Error:', error);
        mostrarAlerta(error.message, 'danger');
    }
}

    // Utilidades
    function mostrarAlerta(mensaje, tipo) {
        const alerta = document.createElement('div');
        alerta.className = `alert alert-${tipo} alert-dismissible fade show fixed-top mt-3 mx-3`;
        alerta.role = 'alert';
        alerta.innerHTML = `
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        `;

        document.body.prepend(alerta);

        setTimeout(() => {
            alerta.classList.remove('show');
            setTimeout(() => alerta.remove(), 150);
        }, 5000);
    }
});