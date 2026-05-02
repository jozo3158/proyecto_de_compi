import java.util.*;

public class DatabaseEngine {

    // Nombre de la base de datos actual
    public static String currentDB = "default";

    // Estructura: BD -> Tabla -> Filas
    // BD: nombre -> (tabla: nombre -> lista de filas)
    public static Map<String, Map<String, List<Map<String, Object>>>> databases = new HashMap<>();

    static {
        databases.put("default", new HashMap<>());
    }

    public static void createDatabase(String name) {
        databases.putIfAbsent(name, new HashMap<>());
        System.out.println("✔ Base de datos creada: " + name);
    }

    public static void useDatabase(String name) {
        databases.putIfAbsent(name, new HashMap<>());
        currentDB = name;
        System.out.println("✔ Usando base de datos: " + name);
    }

    public static void createTable(String table, List<String> columns) {
        Map<String, List<Map<String, Object>>> db = databases.get(currentDB);
        if (!db.containsKey(table)) {
            db.put(table, new ArrayList<>());
            System.out.println("✔ Tabla creada: " + table + " con columnas " + columns);
        } else {
            System.out.println("⚠ La tabla ya existe: " + table);
        }
    }

    public static void insert(String table, List<Object> values, List<String> columns) {
        Map<String, List<Map<String, Object>>> db = databases.get(currentDB);
        if (!db.containsKey(table)) {
            System.out.println("❌ La tabla no existe: " + table);
            return;
        }

        Map<String, Object> row = new LinkedHashMap<>();
        for (int i = 0; i < columns.size(); i++) {
            Object val = (i < values.size()) ? values.get(i) : null;
            row.put(columns.get(i), val);
        }

        db.get(table).add(row);
        System.out.println("✔ Insert realizado en " + table + ": " + row);
    }

    public static void selectAll(String table) {
        Map<String, List<Map<String, Object>>> db = databases.get(currentDB);
        if (!db.containsKey(table)) {
            System.out.println("❌ La tabla no existe: " + table);
            return;
        }

        List<Map<String, Object>> rows = db.get(table);
        System.out.println("📌 SELECT * FROM " + table + " (" + rows.size() + " filas):");
        for (Map<String, Object> row : rows) {
            System.out.println(row);
        }
    }
}
