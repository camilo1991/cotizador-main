<?php
require_once 'conexion.php';

header('Content-Type: application/json');
$data = json_decode(file_get_contents('php://input'), true);

if (empty($data['nombre'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Nombre requerido']);
    exit;
}

// Verificar si ya existe
$stmt = $conn->prepare("SELECT id FROM categorias WHERE nombre = ?");
$stmt->bind_param("s", $data['nombre']);
$stmt->execute();
$exists = $stmt->get_result()->num_rows > 0;

if ($exists) {
    echo json_encode(['success' => false, 'error' => 'La categoría ya existe']);
    exit;
}

// Crear nueva
$stmt = $conn->prepare("INSERT INTO categorias (nombre) VALUES (?)");
$stmt->bind_param("s", $data['nombre']);
$stmt->execute();

echo json_encode([
    'success' => true,
    'id' => $conn->insert_id,
    'nombre' => $data['nombre']
]);
?>