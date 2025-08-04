<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../includes/conexion.php';

try {
    $query = "SELECT id, nombre FROM categorias ORDER BY nombre";
    $result = $conn->query($query);
    
    $categorias = [];
    while ($row = $result->fetch_assoc()) {
        $categorias[] = $row;
    }
    
    echo json_encode($categorias);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error al obtener categorías: ' . $e->getMessage()
    ]);
}