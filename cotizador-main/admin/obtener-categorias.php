<?php
require_once __DIR__ . '/conexion.php';

header('Content-Type: application/json');

$query = "SELECT id, nombre FROM categorias ORDER BY nombre";
$result = $conn->query($query);

if (!$result) {
    echo json_encode(['error' => 'Error en la consulta: ' . $conn->error]);
    exit;
}

$categorias = $result->fetch_all(MYSQLI_ASSOC);
echo json_encode($categorias);

$conn->close();
?>