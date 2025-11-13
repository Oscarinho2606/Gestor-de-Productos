// Base de datos local
let productos = JSON.parse(localStorage.getItem('productos')) || [];
let productoEditando = null;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    inicializarApp();
    actualizarVista();
});

function inicializarApp() {
    // Navegación por tabs
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // Remover active de todos
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
            
            // Activar actual
            this.classList.add('active');
            const tabId = this.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Filtros en tiempo real
    document.getElementById('buscarNombre')?.addEventListener('input', filtrarProductos);
    document.getElementById('buscarFabricante')?.addEventListener('input', filtrarProductos);
}

// Funciones CRUD
function agregarProducto() {
    const producto = obtenerDatosFormulario();
    
    if (!validarProducto(producto)) return;
    
    // Verificar si el código ya existe
    if (productos.some(p => p.codigo === producto.codigo)) {
        mostrarNotificacion('El código del producto ya existe', 'error');
        return;
    }
    
    productos.push(producto);
    guardarDatos();
    mostrarNotificacion('Producto agregado exitosamente', 'success');
    limpiarFormulario();
    actualizarVista();
}

function buscarProducto() {
    const codigo = document.getElementById('buscarCodigo').value.trim();
    
    if (!codigo) {
        mostrarNotificacion('Ingrese un código para buscar', 'warning');
        return;
    }
    
    const producto = productos.find(p => p.codigo === codigo);
    const resultadoDiv = document.getElementById('resultadoBusqueda');
    
    if (producto) {
        resultadoDiv.innerHTML = `
            <div class="producto-encontrado">
                <div class="producto-header">
                    <h3>Producto Encontrado</h3>
                    <button class="btn btn-outline" onclick="cargarParaEditar('${producto.codigo}')">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                </div>
                <div class="producto-info">
                    <div class="info-item">
                        <strong>Código:</strong> ${producto.codigo}
                    </div>
                    <div class="info-item">
                        <strong>Nombre:</strong> ${producto.nombre}
                    </div>
                    <div class="info-item">
                        <strong>Precio:</strong> $${parseFloat(producto.precio).toFixed(2)}
                    </div>
                    <div class="info-item">
                        <strong>Fabricante:</strong> ${producto.fabricante}
                    </div>
                </div>
            </div>
        `;
    } else {
        resultadoDiv.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search fa-3x"></i>
                <p>No se encontró ningún producto con el código: "${codigo}"</p>
            </div>
        `;
    }
}

function cargarParaEditar(codigo) {
    const producto = productos.find(p => p.codigo === codigo);
    if (producto) {
        document.getElementById('codigo').value = producto.codigo;
        document.getElementById('nombre').value = producto.nombre;
        document.getElementById('precio').value = producto.precio;
        document.getElementById('fabricante').value = producto.fabricante;
        
        // Cambiar a tab de gestión
        document.querySelector('[data-tab="gestion"]').click();
        
        mostrarNotificacion('Producto cargado para editar', 'success');
    }
}

function actualizarProducto() {
    const codigo = document.getElementById('codigo').value.trim();
    
    if (!codigo) {
        mostrarNotificacion('Ingrese el código del producto a actualizar', 'warning');
        return;
    }
    
    const index = productos.findIndex(p => p.codigo === codigo);
    
    if (index === -1) {
        mostrarNotificacion('Producto no encontrado', 'error');
        return;
    }
    
    const productoActualizado = obtenerDatosFormulario();
    
    if (!validarProducto(productoActualizado)) return;
    
    productos[index] = productoActualizado;
    guardarDatos();
    mostrarNotificacion('Producto actualizado exitosamente', 'success');
    limpiarFormulario();
    actualizarVista();
}

function eliminarProducto() {
    const codigo = document.getElementById('codigo').value.trim();
    
    if (!codigo) {
        mostrarNotificacion('Ingrese el código del producto a eliminar', 'warning');
        return;
    }
    
    if (!confirm('¿Está seguro de que desea eliminar este producto?')) {
        return;
    }
    
    const index = productos.findIndex(p => p.codigo === codigo);
    
    if (index === -1) {
        mostrarNotificacion('Producto no encontrado', 'error');
        return;
    }
    
    productos.splice(index, 1);
    guardarDatos();
    mostrarNotificacion('Producto eliminado exitosamente', 'success');
    limpiarFormulario();
    actualizarVista();
}

// Funciones auxiliares
function obtenerDatosFormulario() {
    return {
        codigo: document.getElementById('codigo').value.trim(),
        nombre: document.getElementById('nombre').value.trim(),
        precio: parseFloat(document.getElementById('precio').value),
        fabricante: document.getElementById('fabricante').value.trim()
    };
}

function validarProducto(producto) {
    if (!producto.codigo || !producto.nombre || !producto.precio || !producto.fabricante) {
        mostrarNotificacion('Todos los campos son obligatorios', 'error');
        return false;
    }
    
    if (producto.precio <= 0) {
        mostrarNotificacion('El precio debe ser mayor a 0', 'error');
        return false;
    }
    
    return true;
}

function limpiarFormulario() {
    document.getElementById('productForm').reset();
}

function actualizarVista() {
    actualizarTabla();
    actualizarEstadisticas();
}

function actualizarTabla() {
    const tbody = document.getElementById('tablaBody');
    const filtroNombre = document.getElementById('buscarNombre')?.value.toLowerCase() || '';
    const filtroFabricante = document.getElementById('buscarFabricante')?.value.toLowerCase() || '';
    
    let productosFiltrados = productos.filter(p => 
        p.nombre.toLowerCase().includes(filtroNombre) &&
        p.fabricante.toLowerCase().includes(filtroFabricante)
    );
    
    if (productosFiltrados.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-table">
                    <i class="fas fa-box-open"></i>
                    <p>No hay productos registrados</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = productosFiltrados.map(producto => `
        <tr class="product-row">
            <td><strong>${producto.codigo}</strong></td>
            <td>${producto.nombre}</td>
            <td>$${parseFloat(producto.precio).toFixed(2)}</td>
            <td>${producto.fabricante}</td>
            <td>
                <button class="btn-action" onclick="cargarParaEditar('${producto.codigo}')" title="Editar">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-action btn-danger" onclick="eliminarProductoDirecto('${producto.codigo}')" title="Eliminar">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function eliminarProductoDirecto(codigo) {
    if (!confirm('¿Está seguro de que desea eliminar este producto?')) {
        return;
    }
    
    const index = productos.findIndex(p => p.codigo === codigo);
    
    if (index !== -1) {
        productos.splice(index, 1);
        guardarDatos();
        mostrarNotificacion('Producto eliminado exitosamente', 'success');
        actualizarVista();
    }
}

function filtrarProductos() {
    actualizarTabla();
}

function actualizarEstadisticas() {
    const total = productos.length;
    const valorTotal = productos.reduce((sum, p) => sum + parseFloat(p.precio), 0);
    
    document.getElementById('totalProductos').textContent = `Total: ${total} producto${total !== 1 ? 's' : ''}`;
    document.getElementById('valorInventario').textContent = `Valor: $${valorTotal.toFixed(2)}`;
}

function exportarDatos() {
    if (productos.length === 0) {
        mostrarNotificacion('No hay datos para exportar', 'warning');
        return;
    }
    
    const csv = [
        ['Código', 'Nombre', 'Precio', 'Fabricante'],
        ...productos.map(p => [p.codigo, p.nombre, p.precio, p.fabricante])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventario_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    mostrarNotificacion('Datos exportados exitosamente', 'success');
}

function guardarDatos() {
    localStorage.setItem('productos', JSON.stringify(productos));
}

function mostrarNotificacion(mensaje, tipo = 'success') {
    const notifications = document.getElementById('notifications');
    const notification = document.createElement('div');
    notification.className = `notification ${tipo}`;
    notification.innerHTML = `
        <i class="fas fa-${tipo === 'success' ? 'check' : tipo === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
        <span>${mensaje}</span>
    `;
    
    notifications.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Estilos adicionales para elementos dinámicos
const style = document.createElement('style');
style.textContent = `
    .producto-encontrado {
        background: var(--surface);
        border-radius: 8px;
        padding: 1.5rem;
        border-left: 4px solid var(--success);
    }
    
    .producto-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }
    
    .producto-info {
        display: grid;
        gap: 0.5rem;
    }
    
    .info-item {
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--border);
    }
    
    .btn-action {
        padding: 6px 12px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        margin: 0 2px;
        background: var(--background);
        color: var(--text);
    }
    
    .btn-action:hover {
        background: var(--primary);
        color: white;
    }
    
    .empty-table {
        text-align: center;
        padding: 3rem;
        color: var(--text-light);
    }
    
    .empty-table i {
        font-size: 3rem;
        margin-bottom: 1rem;
        opacity: 0.5;
    }
`;
document.head.appendChild(style);