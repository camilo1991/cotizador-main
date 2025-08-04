<?php
session_start();
header('Content-Type: application/json');

// Verificar si la sesión está activa
if (!isset($_SESSION['usuario']) || !isset($_SESSION['rol'])) {
    echo json_encode([
        'autenticado' => false,
        'mensaje' => 'Debes iniciar sesión'
    ]);
    exit;
}

// Verificar si se requiere un rol específico (para el panel de admin)
if (isset($_GET['requiere_rol'])) {
    $rolRequerido = $_GET['requiere_rol'];
    $autorizado = ($_SESSION['rol'] === $rolRequerido);
    
    if (!$autorizado) {
        echo json_encode([
            'autenticado' => true,
            'autorizado' => false,
            'mensaje' => 'No tienes permisos suficientes'
        ]);
        exit;
    }
}

// Si todo está correcto
echo json_encode([
    'autenticado' => true,
    'autorizado' => true,
    'usuario' => $_SESSION['usuario'],
    'rol' => $_SESSION['rol']
]);
?>