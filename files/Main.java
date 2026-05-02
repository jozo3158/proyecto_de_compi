/*
 * Clase principal del Analizador SQL Simplificado
 * Integra JFlex (Lexer) y CUP (Parser)
 * Laboratorio: Gramática SQL simplificada con JFlex y CUP
 *
 * Compilación:
 *   1. jflex sql.flex          → genera Lexer.java
 *   2. cup sql.cup             → genera parser.java y sym.java
 *   3. javac -cp cup.jar *.java
 *
 * Ejecución:
 *   java -cp .;cup.jar Main               (leer de stdin)
 *   java -cp .;cup.jar Main entrada.sql   (leer de archivo)
 */

import java.io.*;
import java_cup.runtime.*;

public class Main {

    public static void main(String[] args) {
        Reader entrada = null;
        String fuente  = "entrada estándar";

        /* ── Determinar fuente de entrada ── */
        if (args.length > 0) {
            fuente = args[0];
            try {
                entrada = new FileReader(args[0]);
            } catch (FileNotFoundException e) {
                System.err.println("Error: no se encontró el archivo '" + args[0] + "'");
                System.exit(1);
            }
        } else {
            /* Si no hay argumento, usar stdin */
            entrada = new InputStreamReader(System.in);
            System.out.println("Leyendo desde stdin (ingrese las sentencias SQL y presione Ctrl+D / Ctrl+Z para terminar):");
            System.out.println();
        }

        System.out.println("═══════════════════════════════════════════════════");
        System.out.println("  Analizador SQL Simplificado — JFlex + CUP");
        System.out.println("  Fuente: " + fuente);
        System.out.println("═══════════════════════════════════════════════════");
        System.out.println();

        try {
            /* ── Crear analizador léxico ── */
            Lexer lexer = new Lexer(entrada);

            /* ── Crear analizador sintáctico ── */
            parser parser = new parser(lexer);

            /* ── Ejecutar el análisis ── */
            parser.parse();

            /* ── Resultado final ── */
            System.out.println();
            if (parser.tieneErrores()) {
                System.out.println("═══════════════════════════════════════════════════");
                System.out.println("  RESULTADO: ✗ Se encontraron errores.");
                System.out.println("═══════════════════════════════════════════════════");
                System.exit(1);
            } else {
                System.out.println("═══════════════════════════════════════════════════");
                System.out.println("  RESULTADO: ✔ Todas las sentencias son válidas.");
                System.out.println("═══════════════════════════════════════════════════");
            }

        } catch (RuntimeException e) {
            System.err.println();
            System.err.println("═══════════════════════════════════════════════════");
            System.err.println("  RESULTADO: ✗ Error fatal — " + e.getMessage());
            System.err.println("═══════════════════════════════════════════════════");
            System.exit(2);
        } catch (Exception e) {
            System.err.println();
            System.err.println("Error inesperado: " + e.getMessage());
            e.printStackTrace();
            System.exit(3);
        } finally {
            try {
                if (entrada != null) entrada.close();
            } catch (IOException ignored) {}
        }
    }
}
