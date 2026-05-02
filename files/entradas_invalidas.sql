-- ═══════════════════════════════════════════════════
--  Ejemplos de entrada INVÁLIDOS
--  Analizador SQL Simplificado — JFlex + CUP
--  (Cada bloque provoca un error específico)
-- ═══════════════════════════════════════════════════

-- ERROR 1: Falta el punto y coma al final
select * from tabla1

-- ERROR 2: CREATE TABLE sin paréntesis de cierre
create table estudiante (
    nombre varchar(50)
;

-- ERROR 3: SELECT sin FROM
select nombre;

-- ERROR 4: INSERT con VALUES pero sin lista de valores
insert into tabla1(campo1) values ();

-- ERROR 5: UPDATE sin SET
update tabla1 where id = 1;

-- ERROR 6: Tipo de dato no reconocido
create table demo (
    codigo text
);

-- ERROR 7: JOIN sin ON
select * from tabla1 a join tabla2 b;

-- ERROR 8: Carácter no reconocido (error léxico)
select @ from tabla1;

-- ERROR 9: INSERT sin fuente (ni VALUES ni SELECT)
insert into tabla1(campo1);

-- ERROR 10: DELETE sin FROM
delete tabla1 where id = 1;
