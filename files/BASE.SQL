CREATE DATABASE biblioteca;
USE biblioteca;

CREATE TABLE tb_analisis (
    idregistro INT,
    idcategoria INT
);

CREATE TABLE tbBitacora (
    idbitacora INT,
    Fecha VARCHAR(50),
    idmotivo INT,
    idUsuario INT,
    Descripcion VARCHAR(4000)
);

CREATE TABLE tbUsuario (
    idUsuario INT,
    PrimerNombre VARCHAR(50),
    SegundoNombre VARCHAR(50),
    PrimerApellido VARCHAR(50),
    SegundoApellido VARCHAR(50),
    FechaNacimiento VARCHAR(50),
    Genero VARCHAR(10),
    Correo VARCHAR(100),
    Telefono VARCHAR(50),
    FechaRegistro VARCHAR(50),
    idSucursal INT
);

CREATE TABLE tbDireccion (
    idUsuario INT,
    Direccion VARCHAR(200),
    idEstado INT,
    idDireccion INT,
    idUbigeo1 INT,
    idUbigeo2 INT
);

CREATE TABLE tbEstado (
    idEstado INT,
    Estado VARCHAR(50)
);

CREATE TABLE tbCategoriaLibro (
    idCategoria INT,
    NombreCategoria VARCHAR(100),
    idEstado INT
);

CREATE TABLE tbLibro (
    idLibro INT,
    Titulo VARCHAR(200),
    Autor VARCHAR(150),
    ISBN VARCHAR(50),
    AnioPublicacion INT,
    idCategoria INT,
    idEstado INT
);

CREATE TABLE tbPrestamo (
    idPrestamo INT,
    idUsuario INT,
    idLibro INT,
    FechaPrestamo VARCHAR(50),
    FechaDevolucion VARCHAR(50),
    idEstado INT
);

CREATE TABLE tbSucursal (
    idSucursal INT,
    NombreSucursal VARCHAR(100),
    Direccion VARCHAR(200),
    Telefono VARCHAR(50)
);

CREATE TABLE tbUbicacionGeografica1 (
    idUbigeo1 INT,
    NombreUbigeo VARCHAR(50)
);

CREATE TABLE tbUbicacionGeografica2 (
    idUbigeo2 INT,
    idUbigeo1 INT,
    Nombre VARCHAR(50)
);

-- INSERTS

INSERT INTO tb_analisis (idregistro, idcategoria) VALUES (1, 1);
INSERT INTO tb_analisis (idregistro, idcategoria) VALUES (2, 2);

INSERT INTO tbEstado (idEstado, Estado) VALUES (1, "Activo");
INSERT INTO tbEstado (idEstado, Estado) VALUES (2, "Inactivo");
INSERT INTO tbEstado (idEstado, Estado) VALUES (3, "Prestado");
INSERT INTO tbEstado (idEstado, Estado) VALUES (4, "Devuelto");

INSERT INTO tbSucursal (idSucursal, NombreSucursal, Direccion, Telefono) 
VALUES (1, "Biblioteca Central", "Zona 1 Ciudad", "22334455");

INSERT INTO tbCategoriaLibro (idCategoria, NombreCategoria, idEstado) 
VALUES (1, "Ciencia", 1);
INSERT INTO tbCategoriaLibro (idCategoria, NombreCategoria, idEstado) 
VALUES (2, "Historia", 1);
INSERT INTO tbCategoriaLibro (idCategoria, NombreCategoria, idEstado) 
VALUES (3, "Literatura", 1);

INSERT INTO tbLibro (idLibro, Titulo, Autor, ISBN, AnioPublicacion, idCategoria, idEstado)
VALUES (1, "Introducción a la Física", "Isaac Newton", "ISBN001", 2010, 1, 1);
INSERT INTO tbLibro (idLibro, Titulo, Autor, ISBN, AnioPublicacion, idCategoria, idEstado)
VALUES (2, "Historia de Guatemala", "Severo Martínez", "ISBN002", 2005, 2, 1);
INSERT INTO tbLibro (idLibro, Titulo, Autor, ISBN, AnioPublicacion, idCategoria, idEstado)
VALUES (3, "Don Quijote de la Mancha", "Miguel de Cervantes", "ISBN003", 1605, 3, 1);

INSERT INTO tbUsuario (idUsuario, PrimerNombre, SegundoNombre, PrimerApellido, SegundoApellido, FechaNacimiento, Genero, Correo, Telefono, FechaRegistro, idSucursal)
VALUES (1, "Juan", "Carlos", "Pérez", "López", "1995/06/15", "M", "juanp@mail.com", "55551111", "2024/04/01", 1);

INSERT INTO tbUsuario (idUsuario, PrimerNombre, SegundoNombre, PrimerApellido, SegundoApellido, FechaNacimiento, Genero, Correo, Telefono, FechaRegistro, idSucursal)
VALUES (2, "María", "Fernanda", "Gómez", "Ruiz", "1998/02/20", "F", "maria@mail.com", "55552222", "2024/04/02", 1);

INSERT INTO tbUsuario (idUsuario, PrimerNombre, SegundoNombre, PrimerApellido, SegundoApellido, FechaNacimiento, Genero, Correo, Telefono, FechaRegistro, idSucursal)
VALUES (3, "María", "Angelica", "Mendez", "Lopez", "1998/02/20", "F", "maria@gmail.com", "11112222", "2024/04/02", 1);

INSERT INTO tbPrestamo (idPrestamo, idUsuario, idLibro, FechaPrestamo, FechaDevolucion, idEstado)
VALUES (1, 1, 1, "2024/04/05", "2024/04/12", 4);

INSERT INTO tbPrestamo (idPrestamo, idUsuario, idLibro, FechaPrestamo, FechaDevolucion, idEstado)
VALUES (2, 2, 3, "2024/04/06", "", 3);

INSERT INTO tbUbicacionGeografica1 (idUbigeo1, NombreUbigeo) VALUES (1, "Guatemala");
INSERT INTO tbUbicacionGeografica1 (idUbigeo1, NombreUbigeo) VALUES (2, "Sacatepéquez");

INSERT INTO tbUbicacionGeografica2 (idUbigeo2, idUbigeo1, Nombre) VALUES (1, 1, "Ciudad de Guatemala");
INSERT INTO tbUbicacionGeografica2 (idUbigeo2, idUbigeo1, Nombre) VALUES (2, 2, "Antigua Guatemala");

USE biblioteca;

SELECT * FROM tb_analisis;
SELECT * FROM tbBitacora;
SELECT * FROM tbUsuario;
SELECT * FROM tbDireccion;
SELECT * FROM tbEstado;
SELECT * FROM tbCategoriaLibro;
SELECT * FROM tbLibro;
SELECT * FROM tbPrestamo;
SELECT * FROM tbSucursal;
SELECT * FROM tbUbicacionGeografica1;
SELECT * FROM tbUbicacionGeografica2;
