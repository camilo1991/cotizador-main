<?php
header('Content-Type: application/json');

// Conexión a la base de datos
$host = 'localhost';
$usuario = 'camilo2';
$contrasena = 'camilo2*';
$base_datos = 'cotizar_db';

$conn = new mysqli($host, $usuario, $contrasena, $base_datos);
if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Error de conexión']);
    exit;
}

// Obtener datos enviados por JSON
$data = json_decode(file_get_contents("php://input"), true);

// Verificar que existan los campos necesarios
if (!isset($data['usuario'], $data['contrasena'], $data['correo'], $data['nombre'])) {
    echo json_encode(['success' => false, 'message' => 'Faltan datos']);
    exit;
}

$usuario = trim($data['usuario']);
$contrasena_raw = $data['contrasena'];
$correo = trim($data['correo']);
$nombre = trim($data['nombre']);
$rol = 'cliente'; // Rol por defecto

// Validar correo
if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Correo inválido']);
    exit;
}

// Verificar si ya existe el usuario
$stmt_check = $conn->prepare("SELECT id_user FROM usuarios WHERE usuario = ?");
$stmt_check->bind_param("s", $usuario);
$stmt_check->execute();
$stmt_check->store_result();

if ($stmt_check->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'El usuario ya existe']);
    exit;
}
$stmt_check->close();

// Hashear la contraseña
$contrasena_hashed = password_hash($contrasena_raw, PASSWORD_DEFAULT);

// Insertar el nuevo usuario
$stmt_insert = $conn->prepare("INSERT INTO usuarios (usuario, contrasena, rol, correo, nombre) VALUES (?, ?, ?, ?, ?)");
$stmt_insert->bind_param("sssss", $usuario, $contrasena_hashed, $rol, $correo, $nombre);

if ($stmt_insert->execute()) {
    echo json_encode(['success' => true, 'message' => 'Usuario registrado correctamente']);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al guardar']);
}

$stmt_insert->close();
$conn->close();
