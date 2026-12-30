

const botonBuscar = document.getElementById("buscar-cliente");

const resultadoBusqueda = document.getElementById("resultado-busqueda");


botonBuscar.addEventListener("click", async () => {

  

  const ID = Number(document.getElementById("id").value);

  

  if(!Number.isInteger(ID) || ID <= 0){
    resultadoBusqueda.textContent = "debe ser entero y mayor a cero";
    return false;
  }

  const respuesta = await fetch(`http://localhost:3000/clientes/${ID}`,{
    method: "GET"

  });
  const dato = await respuesta.json();

  if(!respuesta.ok){
    return respuesta.status(500)({
      exito: false,
      mensaje: "ocurrio un error"
    }); 
  }

  resultadoBusqueda.textContent = `nombre: ${dato.datos.nombre},
correo: ${dato.datos.correo},
edad: ${dato.datos.edad}`;

  
}

);

const formulario = document.getElementById("formulario-cliente");

formulario.addEventListener("submit", (evento) => {
  
  evento.preventDefault();


  const nombre = document.getElementById("nombre").value;

  const correo = document.getElementById("correo").value;

  const edad = Number(document.getElementById("edad").value);

  const cliente ={
    nombre: nombre,
    edad: edad,
    correo: correo
  };

  if(clienteSeleccionado === null){
    registrarCliente(cliente);
  }else{
    actualizarCliente(clienteSeleccionado, cliente);
  }

  async function registrarCliente(cliente) {
    
    try { 

      const respuesta = await fetch("http://localhost:3000/clientes",{
        method: "POST",

        headers: {
          "content-Type": "application/json"
        },

        body: JSON.stringify(cliente)
      });

      const datos = await respuesta.json();

      if(respuesta.ok){
        console.log("registro exitoso", datos);

        obtenerClientes();
      }
      else{
        console.log("Error al registrar", datos);
      }
      
    } catch (error) {
      console.log("Error de conexion", error);
      
    }

  }

});

 async function obtenerClientes(){
  try {

    const respuesta = await fetch("http://localhost:3000/clientes",{
      method: "GET",

    
    });
  
      const clientes = await respuesta.json();

    console.log(Array.isArray(clientes.datos));

    console.log(clientes);

      if(!respuesta.ok){
        return false;
      }

      const listaClientes = document.getElementById("lista-clientes");

      listaClientes.innerHTML = "";

      clientes.datos.forEach((cliente) => {

        const tarjeta = document.createElement("div");

        const nombre = document.createElement("h3");

        const correo = document.createElement("p");

        const edad = document.createElement("P");

        const boton = document.createElement("button");
        boton.textContent = "ver detalles";

        const botonr = document.createElement("button");
        botonr.textContent = "eliminar";


        boton.addEventListener("click", () => {

          clienteSeleccionado = cliente.id;

          document.getElementById("nombre").value = cliente.nombre;

          document.getElementById("correo").value = cliente.correo;

          document.getElementById("edad").value = cliente.edad;

          });

          botonr.addEventListener("click", async () => {

            const respuesta = await fetch(`http://localhost:3000/clientes/${cliente.id}`,
             { method: "DELETE" }
            );

            const resultado = await respuesta.json();

            if(resultado.exito){
              console.log(resultado.mensaje);
            } else{
              console.log(resultado.mensaje);

            }

          });
        
        
        nombre.textContent = cliente.nombre;

        edad.textContent = cliente.edad;

        correo.textContent = cliente.correo;

        tarjeta.appendChild(nombre);

        tarjeta.appendChild(correo);

        tarjeta.appendChild(edad);

        tarjeta.appendChild(boton);

        tarjeta.appendChild(botonr);

        listaClientes.appendChild(tarjeta);

      });

  } catch (error) {
    console.log("ocurrio un error", error.message);
  }
  
 }

 obtenerClientes();

 async function actualizarCliente(id, cliente) {

  try{
    const respuesta = await fetch(`http://localhost:3000/clientes/${id}`,{
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(cliente)
    });

    const resultado = await respuesta.json();

    if(!respuesta.ok){
      return false;
    }else{
      console.log("se registro correctamente");
    }

  }catch (error){
    console.log(error.message);
  }
  
}
