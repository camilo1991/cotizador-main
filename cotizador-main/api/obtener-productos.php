<?php
require_once 'conexion.php';
header('Content-Type: application/json');

try {
    // Consulta SQL para obtener productos
    $query = "SELECT p.*, c.nombre as categoria_nombre 
              FROM productos p
              LEFT JOIN categorias c ON p.categoria_id = c.id";
    
    $result = $conn->query($query);
    
    if (!$result) {
        throw new Exception("Error en la consulta SQL: " . $conn->error);
    }
    
    $productos = array();
    while ($row = $result->fetch_assoc()) {
        // Asegurar que los datos estén en el formato correcto
        $row['precio'] = (float)$row['precio'];
        $row['categoria_id'] = (int)$row['categoria_id'];
        $productos[] = $row;
    }
    
    // Estructura de respuesta estándar
    echo json_encode([
        'success' => true,
        'data' => [
            'productos' => $productos
        ]
    ]);
    
} catch (Exception $e) {
    // Manejo estructurado de errores
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'data' => null
    ]);
}
?>