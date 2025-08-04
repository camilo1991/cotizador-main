<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../includes/conexion.php';

$data = json_decode(file_get_contents('php://input'), true);

if (empty($data['nombre'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Nombre de categoría requerido']);
    exit;
}

try {
    // Verificar si ya existe
    $stmt = $conn->prepare("SELECT id FROM categorias WHERE nombre = ?");
    $stmt->bind_param("s", $data['nombre']);
    $stmt->execute();
    
    if ($stmt->get_result()->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'La categoría ya existe']);
        exit;
    }
    
    // Insertar nueva categoría
    $stmt = $conn->prepare("INSERT INTO categorias (nombre) VALUES (?)");
    $stmt->bind_param("s", $data['nombre']);
    $stmt->execute();
    
    echo json_encode([
        'success' => true,
        'message' => 'Categoría creada',
        'id' => $stmt->insert_id
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error al guardar categoría: ' . $e->getMessage()
    ]);
}