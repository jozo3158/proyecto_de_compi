-- ═══════════════════════════════════════════════════
--  Ejemplos de entrada VÁLIDOS
--  Analizador SQL Simplificado — JFlex + CUP
-- ═══════════════════════════════════════════════════

-- 1. CREATE TABLE con varios tipos de datos
create table estudiante (
    edad int,
    nombre varchar(50),
    fecha_nacimiento datetime,
    score decimal(18,2)
);

-- 2. SELECT con función conteo
select conteo(*) from tb_estudiante;

-- 3. SELECT con alias y JOIN
select * from tabla1 a join tabla2 b on (b.id = a.id);

-- 4. UPDATE con WHERE
update tabla1 set campo = '123' where condicion = 123;

-- 5. INSERT con VALUES
insert into tabla1(campo1, campo2) values (123, 'Juan');

-- 6. INSERT con SELECT simple
insert into tabla1 select * from tabla2;

-- 7. INSERT con SELECT y JOIN (caso complejo)
insert into tabla1(campo1, campo2)
select a.campo1, a.campo2
from tabla2 a join tabla3 b on (b.id = a.id);

-- 8. SELECT con WHERE y condición simple
select nombre from estudiante where edad = 20;

-- 9. SELECT con múltiples campos
select campo1, campo2, campo3 from mitabla;

-- 10. UPDATE sin WHERE (cláusula opcional)
update empleados set salario = 5000;

-- 11. DELETE (reto opcional)
delete from tabla1 where id = 1;

-- 12. SELECT con LEFT JOIN (reto opcional)
select a.nombre, b.descripcion
from estudiante a left join curso b on (b.id_est = a.id);

-- 13. SELECT con INNER JOIN (reto opcional)
select * from pedido a inner join cliente b on (b.id = a.id_cliente);

-- 14. SELECT con WHERE con AND (reto opcional)
select * from empleados where departamento = 'TI' and activo = 1;

-- 15. CREATE TABLE con un solo campo
create table log_evento (descripcion varchar(255));
