<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: https://lumenx.com.co");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Manejo de preflight (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Leer el usuario desde el cuerpo JSON
$data = json_decode(file_get_contents("php://input"), true);
$usuarioSolicitado = isset($data['usuario']) ? $data['usuario'] : null;

if (!$usuarioSolicitado) {
    http_response_code(400);
    echo json_encode(["error" => "Usuario no especificado"]);
    exit;
}

// Parámetros de conexión
$host = 'localhost';
$usuario = 'camilo2';
$contrasena = 'camilo2*';
$base_datos = 'cotizar_db';

// Conexión
$conn = new mysqli($host, $usuario, $contrasena, $base_datos);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión a la base de datos"]);
    exit;
}

// Consulta condicional
if ($usuarioSolicitado === 'Administrador') {
    $sql = "SELECT id, cliente, direccion, telefono, pais, productos, total, fecha, asesor, usuario, descuento FROM cotizaciones_Lumenx ORDER BY fecha DESC";
} else {
    $usuarioEscapado = $conn->real_escape_string($usuarioSolicitado);
    $sql = "SELECT id, cliente, direccion, telefono, pais, productos, total, fecha, asesor, usuario, descuento FROM cotizaciones_Lumenx WHERE usuario = '$usuarioEscapado' ORDER BY fecha DESC";
}


$result = $conn->query($sql);

if (!$result) {
    http_response_code(500);
    echo json_encode(["error" => $conn->error]);
    exit;
}

$cotizaciones = [];
while ($row = $result->fetch_assoc()) {
    $row['productos'] = json_decode($row['productos'], true);
    $row['total'] = floatval($row['total']);
    $cotizaciones[] = $row;
}

echo json_encode($cotizaciones);
$conn->close();
?>

