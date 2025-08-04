// session.js
fetch('verificar-sesion.php', { credentials: 'include' })
    .then(res => res.json())
    .then(data => {
        if (!data.autenticado) {
            window.location.href = "/views/login.html";
        } else {
            console.log("✅ Sesión activa:", data.usuario);
            localStorage.setItem("usuario", data.usuario);

            const nombreUsuario = document.getElementById('nombreUsuario');
            if (nombreUsuario) {
                nombreUsuario.textContent = `Hola, ${data.usuario}`;
            }
        }
    })
    .catch(error => {
        console.error("Error de sesión:", error);
        window.location.href = "/views/login.html";
    });
