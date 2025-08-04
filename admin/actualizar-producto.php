<?php
// actualizar-producto.php - Maneja la actualización de productos existentes

require_once __DIR__ . '/../includes/conexion.php';
header('Content-Type: application/json');
ini_set('display_errors', 0);
error_reporting(0);

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido', 405);
    }

    // Validación de campos obligatorios
    $required = ['nombre', 'precio', 'categoria_id'];
    $missing = array_diff($required, array_keys($_POST));
    
    if (!empty($missing)) {
        throw new Exception('Faltan campos requeridos: ' . implode(', ', $missing), 400);
    }

    // Procesamiento de imagen (ejemplo)
    $imagenNombre = null;
    if (!empty($_FILES['imagen'])) {
        $uploadDir = __DIR__ . '/../uploads/productos/';
        if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);
        
        $extension = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
        $imagenNombre = 'prod_' . uniqid() . '.' . $extension;
        move_uploaded_file($_FILES['imagen']['tmp_name'], $uploadDir . $imagenNombre);
    }

    // Insertar en base de datos
    $stmt = $conn->prepare("INSERT INTO productos (...) VALUES (...)");
    // ... bind parameters y execute

    echo json_encode([
        'success' => true,
        'data' => [
            'id' => $conn->insert_id,
            'imagen' => $imagenNombre
        ]
    ]);

} catch (Exception $e) {
    http_response_code($e->getCode() ?: 500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}




ob_start();

// Solo permitir método PUT
if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Método no permitido']);
    exit;
}

// Parsear datos PUT
parse_str(file_get_contents("php://input"), $putData);

try {
    // Validar ID del producto
    if (empty($putData['id'])) {
        throw new Exception('ID de producto no especificado');
    }
    
    $producto_id = (int)$putData['id'];
    
    // Obtener producto actual para manejar la imagen
    $stmt = $conn->prepare("SELECT imagen FROM productos WHERE id = ?");
    $stmt->bind_param("i", $producto_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $productoActual = $result->fetch_assoc();
    
    if (!$productoActual) {
        throw new Exception('Producto no encontrado');
    }
    
    // Procesar imagen si se envió una nueva
    $imagenNombre = $productoActual['imagen'];
    // ... (código similar para manejar imágenes como en admin-productos.php)
    
    // Actualizar producto
    $stmt = $conn->prepare("
        UPDATE productos SET
        codigo = ?,
        nombre = ?,
        descripcion = ?,
        precio = ?,
        categoria_id = ?,
        imagen = ?
        WHERE id = ?
    ");
    
    $stmt->bind_param(
        "sssdisi",
        $putData['codigo'],
        $putData['nombre'],
        $putData['descripcion'],
        $putData['precio'],
        $putData['categoria_id'],
        $imagenNombre,
        $producto_id
    );
    
    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Producto actualizado exitosamente'
        ]);
    } else {
        throw new Exception('Error al actualizar: ' . $conn->error);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
} finally {
    ob_end_flush();
    if (isset($conn)) $conn->close();
}
?>