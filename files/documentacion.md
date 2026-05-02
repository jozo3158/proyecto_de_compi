# Documentación del Proyecto
## Analizador SQL Simplificado con JFlex y CUP

---

## 1. Tokens definidos (Analizador Léxico — `sql.flex`)

### 1.1 Palabras reservadas

| Token       | Lexema(s)                        | Descripción                         |
|-------------|----------------------------------|-------------------------------------|
| `CREATE`    | `create` / `CREATE`              | Inicio de creación de tabla         |
| `TABLE`     | `table` / `TABLE`                | Palabra clave de tabla              |
| `SELECT`    | `select` / `SELECT`              | Inicio de consulta                  |
| `FROM`      | `from` / `FROM`                  | Cláusula de origen                  |
| `WHERE`     | `where` / `WHERE`                | Cláusula de condición               |
| `UPDATE`    | `update` / `UPDATE`              | Inicio de actualización             |
| `SET`       | `set` / `SET`                    | Cláusula de asignación              |
| `INSERT`    | `insert` / `INSERT`              | Inicio de inserción                 |
| `INTO`      | `into` / `INTO`                  | Palabra clave de destino            |
| `VALUES`    | `values` / `VALUES`              | Lista de valores literales          |
| `JOIN`      | `join` / `JOIN`                  | Unión entre tablas                  |
| `ON`        | `on` / `ON`                      | Condición del JOIN                  |
| `AS`        | `as` / `AS`                      | Alias explícito                     |
| `INNER`     | `inner` / `INNER`                | Modificador INNER JOIN (reto)       |
| `LEFT`      | `left` / `LEFT`                  | Modificador LEFT JOIN (reto)        |
| `AND`       | `and` / `AND`                    | Operador lógico AND (reto)          |
| `OR`        | `or` / `OR`                      | Operador lógico OR (reto)           |
| `DELETE`    | `delete` / `DELETE`              | Eliminación de filas (reto)         |

### 1.2 Tipos de dato

| Token      | Lexema          | Descripción                    |
|------------|-----------------|--------------------------------|
| `INT`      | `int`           | Entero                         |
| `VARCHAR`  | `varchar`       | Cadena de longitud variable    |
| `DATETIME` | `datetime`      | Fecha y hora                   |
| `DECIMAL`  | `decimal`       | Número con precisión y escala  |

### 1.3 Función especial

| Token    | Lexema   | Descripción         |
|----------|----------|---------------------|
| `CONTEO` | `conteo` | Función de conteo   |

### 1.4 Símbolos

| Token        | Lexema | Descripción           |
|--------------|--------|-----------------------|
| `LPAREN`     | `(`    | Paréntesis izquierdo  |
| `RPAREN`     | `)`    | Paréntesis derecho    |
| `COMMA`      | `,`    | Coma separadora       |
| `SEMICOLON`  | `;`    | Fin de sentencia      |
| `DOT`        | `.`    | Acceso a campo        |
| `ASTERISK`   | `*`    | Todos los campos      |
| `EQUALS`     | `=`    | Comparación/asignación|

### 1.5 Literales

| Token           | Patrón                     | Descripción                     |
|-----------------|----------------------------|---------------------------------|
| `IDENTIFICADOR` | `[a-zA-Z_][a-zA-Z0-9_]*`  | Nombres de tabla, campo, alias  |
| `NUMERO`        | `[0-9]+(\.[0-9]+)?`        | Entero o decimal                |
| `CADENA`        | `'...'`                    | Texto entre comillas simples    |

> **Nota:** El léxico es **case-insensitive** para las palabras reservadas. Se usan expresiones de clase de caracteres en JFlex para aceptar tanto mayúsculas como minúsculas.

---

## 2. Estructura general de la gramática (Analizador Sintáctico — `sql.cup`)

### 2.1 Símbolo inicial y estructura global

```
programa → lista_sentencias

lista_sentencias → lista_sentencias sentencia
                 | sentencia

sentencia → sentencia_create   ;
          | sentencia_select   ;
          | sentencia_update   ;
          | sentencia_insert   ;
          | sentencia_delete   ;
```

### 2.2 CREATE TABLE

```
sentencia_create → CREATE TABLE id ( lista_columnas )

lista_columnas → lista_columnas , columna
               | columna

columna → id tipo_dato

tipo_dato → INT
          | VARCHAR ( número )
          | DATETIME
          | DECIMAL ( número , número )
```

### 2.3 SELECT

```
sentencia_select → SELECT lista_campos FROM lista_tablas [joins] [WHERE condición]

lista_campos → *
             | conteo(*)
             | campo { , campo }

campo → id | tabla.campo

referencia_tabla → id [alias]

join_item → [INNER|LEFT] JOIN id [alias] ON ( condición )
```

### 2.4 UPDATE

```
sentencia_update → UPDATE id SET lista_asignaciones [WHERE condición]

asignación → id = valor
```

### 2.5 INSERT

```
sentencia_insert → INSERT INTO id [(cols)] VALUES (valores)
                 | INSERT INTO id [(cols)] sentencia_select
```

### 2.6 DELETE (reto opcional)

```
sentencia_delete → DELETE FROM id [WHERE condición]
```

### 2.7 Condiciones

```
condición → condición AND condición_simple
           | condición OR  condición_simple
           | condición_simple

condición_simple → valor_o_campo = valor_o_campo

valor_o_campo → id | tabla.campo | número | 'cadena'
```

---

## 3. Requerimientos de reto opcionales implementados

| Característica                  | Implementado |
|---------------------------------|:------------:|
| Operadores AND / OR en WHERE    | ✔            |
| LEFT JOIN / INNER JOIN          | ✔            |
| DELETE FROM                     | ✔            |
| Múltiples condiciones en WHERE  | ✔            |
| Alias explícito con AS          | ✔            |

---

## 4. Instrucciones de compilación y ejecución

### 4.1 Prerrequisitos

- JDK 8 o superior
- `jflex.jar` — generador de léxico
- `cup.jar` — generador de parser (java-cup-11b.jar)

### 4.2 Pasos de compilación

```bash
# Paso 1 — Generar el léxico
java -jar jflex.jar sql.flex
# Produce: Lexer.java

# Paso 2 — Generar el parser
java -cp cup.jar java_cup.Main sql.cup
# Produce: parser.java y sym.java

# Paso 3 — Compilar todos los .java
javac -cp .;cup.jar *.java        # Windows
javac -cp .:cup.jar *.java        # Linux / macOS
```

### 4.3 Ejecución

```bash
# Leer desde archivo
java -cp .;cup.jar Main entradas_validas.sql

# Leer desde stdin
java -cp .;cup.jar Main
```

---

## 5. Dificultades encontradas

### 5.1 Ambigüedad en alias
El alias de tabla puede aparecer con o sin la palabra `AS`, y puede estar presente o ausente. Esto generó conflictos shift/reduce en CUP porque el parser no sabía si un `IDENTIFICADOR` después de otro era un alias o el inicio de un JOIN. Se resolvió haciendo el alias siempre **opcional** (`alias_opt`) con una producción vacía.

### 5.2 Conflicto valor vs. referencia_campo en condiciones
Un `IDENTIFICADOR` simple podía interpretarse tanto como un campo suelto (`nombre`) como como el inicio de una referencia cualificada (`tabla.campo`). Se unificó bajo `referencia_campo` que maneja ambos casos.

### 5.3 INSERT doble forma
El `INSERT INTO` acepta dos fuentes mutuamente excluyentes: `VALUES (...)` y una `sentencia_select`. Se declaró el no-terminal `fuente_insert` que encapsula ambas alternativas, evitando repetir la cabecera.

### 5.4 Case-insensitive en JFlex
JFlex no tiene una opción global `%ignorecase` estable en todas las versiones. Se optó por escribir cada palabra reservada con clases de caracteres `[aA]`, `[bB]`, etc., lo que es más verboso pero totalmente portable.

### 5.5 Manejo de errores
CUP realiza recuperación de errores con el token especial `error`. Se optó por **no** usar recuperación automática para mostrar mensajes de error más claros en lugar de continuar con un estado inconsistente.

---

## 6. Descripción de archivos entregados

| Archivo                  | Descripción                                         |
|--------------------------|-----------------------------------------------------|
| `sql.flex`               | Analizador léxico JFlex                             |
| `sql.cup`                | Gramática CUP                                       |
| `Main.java`              | Clase principal Java                                |
| `entradas_validas.sql`   | 15 ejemplos de sentencias SQL válidas               |
| `entradas_invalidas.sql` | 10 ejemplos de sentencias con errores intencionales |
| `documentacion.md`       | Este documento                                      |
