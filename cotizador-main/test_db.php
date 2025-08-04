<?php
header('Content-Type: text/plain');

$host = 'localhost';
$usuario = 'camilo2';
$contrasena = 'camilo2*';
$base_datos = 'cotizar_db';
try {
    $conn = new mysqli($host, $usuario, $contrasena, $base_datos);
    
    if ($conn->connect_error) {
        throw new Exception("Conexión fallida: " . $conn->connect_error);
    }
    
    echo "✅ Conexión exitosa a la base de datos!\n\n";
    echo "Información del servidor:\n";
    echo "Versión MySQL: " . $conn->server_info . "\n";
    echo "Host: " . $conn->host_info . "\n";
    
    // Prueba consulta simple
    $result = $conn->query("SHOW TABLES");
    echo "\nTablas en la base de datos:\n";
    
    if ($result->num_rows > 0) {
        while($row = $result->fetch_row()) {
            echo "- " . $row[0] . "\n";
        }
    } else {
        echo "No se encontraron tablas";
    }
    
    $conn->close();
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage();
}
?>
