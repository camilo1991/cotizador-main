<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
session_start();
header('Content-Type: application/json');

$host = 'localhost';
$usuario = 'camilo2';
$contrasena = 'camilo2*';
$base_datos = 'cotizar_db';


require_once __DIR__ . '/../../includes/conexion.php';
$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['usuario']) || !isset($data['clave'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
    exit;
}

$conn = new mysqli($host, $usuario, $contrasena, $base_datos);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error de conexión']);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['usuario']) || !isset($data['clave'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Faltan datos']);
    exit;
}

$usuario_input = $conn->real_escape_string($data['usuario']);
$clave_input = $data['clave'];

$stmt = $conn->prepare("SELECT * FROM usuarios WHERE usuario = ?");
$stmt->bind_param("s", $usuario_input);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado && $resultado->num_rows === 1) {
    $usuario = $resultado->fetch_assoc();

    if (password_verify($clave_input, $usuario['contrasena'])) {
        // Establece TODOS los datos de sesión necesarios
        $_SESSION['usuario'] = $usuario['usuario'];
        $_SESSION['rol'] = $usuario['rol']; // ¡Esto es lo que faltaba!
        $_SESSION['autenticado'] = true;

        echo json_encode([
            'success' => true,
            'usuario' => $usuario['usuario'],
            'rol' => $usuario['rol'],
            'autorizado' => true,
            'message' => 'Autenticación exitosa'
        ]);
    } else {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Contraseña incorrecta']);
    }
} else {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Usuario no encontrado']);
}

$conn->close();
?>