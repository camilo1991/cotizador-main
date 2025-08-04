<?php
// admin-productos.php - Maneja la creación de nuevos productos

// 1. Configuración inicial
require_once '../includes/conexion.php';
header('Content-Type: application/json');
ob_start(); // Captura cualquier output no deseado

// 2. Solo permitir método POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Método no permitido'
    ]);
    exit;
}

// 3. Validar datos básicos
$requiredFields = ['nombre', 'precio', 'categoria_id'];
$missingFields = [];

foreach ($requiredFields as $field) {
    if (empty($_POST[$field])) {
        $missingFields[] = $field;
    }
}

if (!empty($missingFields)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Campos obligatorios faltantes: ' . implode(', ', $missingFields)
    ]);
    exit;
}

try {
    // 4. Procesar imagen si existe
    $imagenNombre = null;
    if (!empty($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        $directorio = '../uploads/';
        if (!is_dir($directorio)) {
            mkdir($directorio, 0755, true);
        }
        
        $extension = pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION);
        $extensionesPermitidas = ['jpg', 'jpeg', 'png', 'gif'];
        
        if (!in_array(strtolower($extension), $extensionesPermitidas)) {
            throw new Exception('Tipo de archivo no permitido');
        }
        
        $imagenNombre = 'producto_' . uniqid() . '.' . $extension;
        $rutaDestino = $directorio . $imagenNombre;
        
        if (!move_uploaded_file($_FILES['imagen']['tmp_name'], $rutaDestino)) {
            throw new Exception('Error al guardar la imagen');
        }
    }

    // 5. Preparar datos para la inserción
    $nombre = trim($_POST['nombre']);
    $descripcion = !empty($_POST['descripcion']) ? trim($_POST['descripcion']) : null;
    $precio = (float)$_POST['precio'];
    $categoria_id = (int)$_POST['categoria_id'];
    $codigo = !empty($_POST['codigo']) ? trim($_POST['codigo']) : null;

    // 6. Insertar en la base de datos
    $stmt = $conn->prepare("
        INSERT INTO productos 
        (codigo, nombre, descripcion, precio, categoria_id, imagen) 
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    
    $stmt->bind_param(
        "sssdis", 
        $codigo,
        $nombre,
        $descripcion,
        $precio,
        $categoria_id,
        $imagenNombre
    );
    
    if ($stmt->execute()) {
        // 7. Respuesta exitosa
        echo json_encode([
            'success' => true,
            'message' => 'Producto creado exitosamente',
            'data' => [
                'id' => $stmt->insert_id,
                'codigo' => $codigo,
                'imagen' => $imagenNombre
            ]
        ]);
    } else {
        // Eliminar imagen si falló la inserción
        if ($imagenNombre && file_exists($rutaDestino)) {
            unlink($rutaDestino);
        }
        throw new Exception('Error al guardar en la base de datos: ' . $conn->error);
    }
    
} catch (Exception $e) {
    // 8. Manejo de errores
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'data' => null
    ]);
} finally {
    // 9. Limpieza
    ob_end_flush();
    if (isset($conn)) $conn->close();
}
?>