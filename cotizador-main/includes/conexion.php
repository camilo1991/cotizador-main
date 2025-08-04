<?php
$host = 'localhost';
$usuario = 'camilo2';
$contrasena = 'camilo2*';
$base_datos = 'cotizar_db';

// Crear conexión mejorada
try {
    $conn = new mysqli($host, $usuario, $contrasena, $base_datos);
    
    // Verificar conexión
    if ($conn->connect_error) {
        throw new Exception("Error de conexión: " . $conn->connect_error);
    }
    
    // Configurar charset
    if (!$conn->set_charset("utf8mb4")) {
        throw new Exception("Error al establecer charset: " . $conn->error);
    }
    
    // Opcional: Mostrar mensaje de éxito en desarrollo
    // error_log("Conexión exitosa a la base de datos");
    
} catch (Exception $e) {
    // Registrar el error y mostrar mensaje apropiado
    error_log($e->getMessage());
    die("Error al conectar con la base de datos. Por favor intente más tarde.");
}
?>