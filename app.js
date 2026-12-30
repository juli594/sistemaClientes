const express = require("express");

const app = express();

const cors = require("cors");

app.use(cors());
app.use(express.json());

const Database = require("better-sqlite3");

const db = new Database ("clientes.db"); 

db.exec(`CREATE TABLE  IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    edad INTEGER NOT NULL)
      `)

app.post("/clientes", (req,res) => {

    const cliente = req.body;

    if(typeof cliente !== "object" || cliente === null || Array.isArray(cliente) ){
        return res.status(400).json({
            exito: false,
            mensaje: "no es un objeto"
        });
    }

    if(!Object.hasOwn(cliente, "nombre") || typeof cliente.nombre !== "string" || cliente.nombre.trim() === ""){
        return res.status(400).json({
            exito: false,
            mensaje: "los datos ingresados son invalidos"
        });
    }

    if(!Object.hasOwn(cliente, "edad") || !Number.isInteger(cliente.edad) || cliente.edad <= 0 || cliente.edad > 120 ){
        return res.status(400).json({
            exito: false,
            mensaje: "los datos ingresados son invalidos"
        });
    }
        const formato =  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if(!Object.hasOwn(cliente, "correo") ||  typeof cliente.correo !== "string" || cliente.correo.trim() === "" || !formato.test(cliente.correo) ){
        return res.status(400).json({
            exito: false,
            mensaje: "los datos ingresados son invalidos"
        });
    }

    try{
       const usuarioExistente = db.prepare(
        "SELECT * FROM clientes WHERE correo = ?"
    ).get(cliente.correo);

    if( usuarioExistente !== undefined){
      return   res.status(409).json({
            exito: false,
            mensaje: "el correo ya existe"
        });
    }

    const resultado = db.prepare(
        "INSERT INTO clientes (nombre, correo, edad) VALUES (?,?,?)"
    ).run(cliente.nombre, cliente.correo, cliente.edad);

    if(resultado.changes === 1){
        return res.status(201).json({
            exito: true,
            mensaje: " se registro correctamente el ingrediente"
        });
    } else{
        res.status(500  ).json({
            exito: false,
            mensaje: " no se registro correctamente"
        });

     }} catch (error){
            return res.status(500).json({
                exito: false,
                mensaje: "Error interno en el servidor"
            });
        }

    }   
);
app.listen(3000, () => {
    console.log("servidor iniciando en el puerto 3000");
});

app.get("/clientes", (req,res) =>{
try {
    const clientes = db.prepare("SELECT * FROM clientes").all();

    return res.status(200).json({
        exito: true,
        mensaje: "consulta- exitosa",
        datos: clientes
    });

} catch {
    return res.status(500).json({
        exito: false,
        mensaje: "ocurrio un error"
    });
}

});

app.get("/clientes/:id", (req, res) => {

    const id = Number(req.params.id);

    if(!Number.isInteger(id) || id <= 0){
        return res.status(400).json({
            exito: false,
            mensaje: "los datos son invalidos"

        });
    }
try{
    const cliente = db.prepare("SELECT * FROM clientes WHERE id = ?").get(id);

    if(cliente === undefined){
        return res.status(404).json({
            exito: false,
            mensaje: "el id no existe"
        });
    }
    else{
        return res.status(200).json({
            exito: true,
            mensaje: "id encontrado",
            datos: cliente
        
        });
    }
} catch (error){ 
    return res.status(500).json({
        exito: false,
        mensaje: "ocurrio un error"
    });

}
});

app.put("/clientes/:id", (req, res) => {

    const id = Number(req.params.id);

    const cliente = req.body;

    if(!Number.isInteger(id) || id <= 0){
        return res.status(400).json({
            exito: false,
            mensaje: "id invalido"
        });
    }
    if(!cliente || typeof cliente !== "object" || Array.isArray(cliente)){
        return res.status(400).json({
            exito: false,
            mensaje: "datos invalidos j"
        });
    }
    if(!Object.hasOwn(cliente, "nombre") || typeof cliente.nombre !== "string" || cliente.nombre.trim() === ""){
        return res.status(400).json({
            exito: false,
            mensaje: "datos invalidos o"
        });
    }
    const formato =  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!Object.hasOwn(cliente, "correo") || typeof cliente.correo !== "string" ||  !formato.test(cliente.correo ) ){
        return res.status(400).json({
            exito: false,
            mensaje: "datos invalidos v"
        });
    }
    if(!Object.hasOwn(cliente, "edad") || !Number.isInteger(cliente.edad) || cliente.edad <= 0 || cliente.edad > 120 ){
        return res.status(400).json({
            exito: false,
            mensaje: "datos invalidos r"
        }); 
    }

    try{
        const resultado = db.prepare(
            "SELECT * FROM clientes WHERE id = ?"
        ).get(id);

        if(!resultado){
            return res.status(400).json({
                mensaje: "el cliente no existe"
            });
        }

        const verificarCorreo = db.prepare(
            "SELECT  * FROM clientes WHERE correo = ? AND id != ?"
        ).get(cliente.correo, id);

        if(verificarCorreo){
            return res.status(400).json({
                exito: false,
                mensaje: " este correo ya esta registrado"
            });
        }

        const consultar = db.prepare(
            "UPDATE clientes SET nombre = ?, correo = ?, edad= ? WHERE id = ?"
        ).run(cliente.nombre, cliente.correo, cliente.edad, id);

        if(consultar.changes === 1){
            return res.status(200).json({
                exito: true, 
                mensaje: "se actualizo correctamente"
            });
    } else {
        return res.status(400).json({
            exito: false,
            mensaje: " ocurrio un error "

        }); }
} catch {
    return res.status(500).json({
        exito: false,
        mensaje: "ocurrio un error en el servidor"
    });
}

});

app.delete("/clientes/:id", (req, res) => {

    const id = Number(req.params.id);

    if(!Number.isInteger(id) || id <= 0){
        return res.status(400).json({
            exito: false,
            mensaje: "los datos son invalidos"
        });
    }
   try{ const cliente = db.prepare(
        `
    SELECT * FROM clientes WHERE id = ?
`
    ).get(id);

    if(!cliente){
        return res.status(404).json({
            exito: false,
            mensaje: "el cliente no existe"
        });
    }

        const resultado = db.prepare("DELETE FROM clientes WHERE id = ?").run(id);


        if(resultado.changes === 1){
            return res.status(200).json({
                exito: true,
                mensaje: "se elimino correctamente"
            });
        }else{
            return res.status(400).json({
                exito: false,
                mensaje: "no se logro eliminar"
            });
        }
    }catch{
        return res.status(500).json({
            exito: false,
            mensaje: "hubo un error en el servidor"
        });
    }



});