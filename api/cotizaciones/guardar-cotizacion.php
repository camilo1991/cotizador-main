<?php
session_start(); // Necesario para acceder a $_SESSION
$host = 'localhost';
$usuario = 'camilo2';
$contrasena = 'camilo2*';
$base_datos = 'cotizar_db';
$conn = new mysqli($host, $usuario_db, $contrasena, $base_datos);

if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['cliente'], $data['productos'], $data['total'])) {
    http_response_code(400);
    echo "Datos incompletos";
    exit;
}

// Escapar y limpiar entradas
$cliente = $conn->real_escape_string($data['cliente']);
$productos = $conn->real_escape_string(json_encode($data['productos']));
$total = floatval($data['total']);
$direccion = isset($data['direccion']) ? $conn->real_escape_string($data['direccion']) : '';
$pais = isset($data['pais']) ? $conn->real_escape_string($data['pais']) : '';
$telefono = isset($data['telefono']) ? $conn->real_escape_string($data['telefono']) : '';
$asesor = isset($data['asesor']) ? $conn->real_escape_string($data['asesor']) : '';
$descuento = isset($data['descuento']) ? intval($data['descuento']) : 0;


// ✅ Tomar el usuario desde la sesión
$usuario = isset($_SESSION['usuario']) ? $conn->real_escape_string($_SESSION['usuario']) : 'desconocido';

if (isset($data['id'])) {
    $id = intval($data['id']);
    $sql = "UPDATE cotizaciones_Lumenx SET cliente='$cliente', productos='$productos', total=$total, direccion='$direccion', usuario='$usuario', telefono='$telefono', pais='$pais', descuento='$descuento' WHERE id=$id";
} else {
    $sql = "INSERT INTO cotizaciones_Lumenx (cliente, productos, total, usuario, direccion, telefono, pais, asesor, descuento) VALUES ('$cliente', '$productos', $total, '$usuario', '$direccion', '$telefono', '$pais', '$asesor', '$descuento' )";
}

if ($conn->query($sql) === TRUE) {
    echo "Cotización guardada con éxito";
} else {
    http_response_code(500);
    echo "Error: " . $conn->error;
}

$conn->close();
?>
