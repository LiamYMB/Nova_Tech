var listaEmpleados = [];
var sesion = null;


window.onload = function() {
    var datosSesion = localStorage.getItem("sesionUsuario");
    if (!datosSesion) {
        window.location.href = "index.html";
        return;
    }

    sesion = JSON.parse(datosSesion);
    document.getElementById("bienvenidoUsuario").innerText = "Bienvenido: "+sesion.name.firstname+" "+sesion.name.lastname;

    var contenedor = document.getElementById("foto");
    var imagen = document.createElement("img");
    imagen.src = "img/logo.png";
    imagen.width = 40;
    imagen.className = "bg-white rounded p-1";
    contenedor.appendChild(imagen);

    obtenerEmpleados();
};

function cerrarSesion() {
    localStorage.removeItem("sesionUsuario");
    window.location.href = "index.html";
}

async function obtenerEmpleados() {
    try {
        var respuesta = await fetch("https://fakestoreapi.com/users");
        var datos = await respuesta.json();
        listaEmpleados = datos;

        mostrarEmpleados();
    } catch (error) {
        alert("Error al obtener los empleados de la API");
    }
}

function mostrarEmpleados() {
    var kpi = document.getElementById("kpiEmpleados");
    if (kpi != null) {
        kpi.innerText = listaEmpleados.length;
    }

    var tbody = document.getElementById("tablaEmpleados");
    if (tbody != null) {
        tbody.innerHTML = "";
        document.getElementById("contadorEmpleados").innerText = listaEmpleados.length + " empleados";

        for (let i = 0; i < listaEmpleados.length; i++) {
            var emp = listaEmpleados[i];
            var fila = document.createElement("tr");
            fila.innerHTML =
                "<td>" + emp.id + "</td>" +
                "<td>" + emp.name.firstname + " " + emp.name.lastname + "</td>" +
                "<td>" + emp.email + "</td>" +
                "<td>" + emp.phone + "</td>" +
                "<td><button type='button' class='btn btn-success btn-sm' onclick='cargaEditar(" + emp.id + ");'>Editar</button></td>" +
                "<td><button type='button' class='btn btn-danger btn-sm' onclick='Eliminar(" + emp.id + ");'>Eliminar</button></td>";
            tbody.appendChild(fila);
        }
    }
}

function validarEmpleado() {
    var nombre = document.getElementById("empNombre").value;
    var correo = document.getElementById("empCorreo").value;
    var telefono = document.getElementById("empTelefono").value;
    var boton = document.getElementById("btnGuardarEmpleado");

    if (nombre != "" && correo != "" && telefono != "") {
        boton.disabled = false;
    } else {
        boton.disabled = true;
    }
}



async function guardarEmpleado() {
    var nombreInput = document.getElementById("empNombre").value.trim();
    var correoInput = document.getElementById("empCorreo").value.trim();
    var telefonoInput = document.getElementById("empTelefono").value.trim();
    var boton = document.getElementById("btnGuardarEmpleado");

    if (!nombreInput || !correoInput || !telefonoInput) {
        alert("Completa el nombre, correo y teléfono antes de agregar.");
        return;
    }

    var nuevoEmpleado = {
        name: { firstname: nombreInput, lastname: "" },
        email: correoInput,
        phone: telefonoInput
    };

    boton.disabled = true;
    try {
        var respuesta = await fetch("https://fakestoreapi.com/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nuevoEmpleado)
        });
        var textoRespuesta = await respuesta.text();
        var datos;

        try {
            datos = textoRespuesta ? JSON.parse(textoRespuesta) : null;
        } catch (errorJson) {
            throw new Error("La API respondió con un formato inesperado.");
        }

        if (!respuesta.ok) {
            var detalle = datos && (datos.message || datos.error);
            throw new Error("La API respondió " + respuesta.status + (detalle ? ": " + detalle : "."));
        }
        if (!datos || typeof datos !== "object") {
            throw new Error("La API no devolvió los datos del empleado.");
        }

        // Completa los campos si la API de prueba solo devuelve parte del objeto.
        datos.name = datos.name || nuevoEmpleado.name;
        datos.email = datos.email || nuevoEmpleado.email;
        datos.phone = datos.phone || nuevoEmpleado.phone;
        datos.id = datos.id || (listaEmpleados.length
            ? Math.max(...listaEmpleados.map(function(emp) { return Number(emp.id) || 0; })) + 1
            : 1);

        listaEmpleados.push(datos);
        mostrarEmpleados();
        document.getElementById("empNombre").value = "";
        document.getElementById("empCorreo").value = "";
        document.getElementById("empTelefono").value = "";
    } catch (error) {
        console.error("Error al guardar empleado:", error);
        alert("No se pudo agregar el empleado: " + error.message + " Revisa tu conexión e inténtalo de nuevo.");
    } finally {
        boton.disabled = false;
    }
}

async function cargaEditar(id) {
    for (let i = 0; i < listaEmpleados.length; i++) {
        if (listaEmpleados[i].id == id) {
            var nuevoNombre = prompt("Nuevo nombre del empleado:", listaEmpleados[i].name.firstname);
            var nuevoCorreo = prompt("Nuevo correo del empleado:", listaEmpleados[i].email);
            var nuevoTelefono = prompt("Nuevo teléfono del empleado:", listaEmpleados[i].phone);

            if (nuevoNombre != null && nuevoNombre != "" && nuevoCorreo != null && nuevoCorreo != "" && nuevoTelefono != null && nuevoTelefono != "") {
                var empleadoEditado = {
                    name: {
                        firstname: nuevoNombre,
                        lastname: ""
                    },
                    email: nuevoCorreo,
                    phone: nuevoTelefono
                };

                try {
                    var respuesta = await fetch("https://fakestoreapi.com/users/" + id, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(empleadoEditado)
                    });

                    if (respuesta.ok) {
                        listaEmpleados[i].name.firstname = nuevoNombre;
                        listaEmpleados[i].email = nuevoCorreo;
                        listaEmpleados[i].phone = nuevoTelefono;
                        mostrarEmpleados();
                    }
                } catch (error) {
                    alert("Error al actualizar el empleado  en la API");
                }
            }
            break;
        }
    }
}

async function Eliminar(id) {
    try {
        var respuesta = await fetch("https://fakestoreapi.com/users/" + id, {
            method: "DELETE"
        });

        if (respuesta.ok) {
            var nuevaLista = [];
            for (let i = 0; i < listaEmpleados.length; i++) {
                if (listaEmpleados[i].id != id) {
                    nuevaLista.push(listaEmpleados[i]);
                }
            }
            listaEmpleados = nuevaLista;
            mostrarEmpleados();
        }
    } catch (error) {
        alert("Error al eliminar el empleado en la API");
    }
}
