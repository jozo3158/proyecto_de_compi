import java.io.*;
import java.net.InetSocketAddress;
import com.sun.net.httpserver.*;

public class Server {

    public static void main(String[] args) throws Exception {

        HttpServer server = HttpServer.create(new InetSocketAddress(8080),0);

        server.createContext("/analizar",(exchange)->{

            if(exchange.getRequestMethod().equalsIgnoreCase("POST")){

                InputStream is = exchange.getRequestBody();
                String sql = new String(is.readAllBytes());

                String resultado;

                try{
                    Lexer lexer = new Lexer(new StringReader(sql));
                    parser p = new parser(lexer);
                    p.parse();

                    resultado = "Sentencia SQL válida";

                }catch(Exception e){
                    resultado = "Error de sintaxis SQL";
                }

                exchange.sendResponseHeaders(200,resultado.length());
                OutputStream os = exchange.getResponseBody();
                os.write(resultado.getBytes());
                os.close();
            }

        });

        server.start();
        System.out.println("Servidor iniciado en http://localhost:8080");

    }

}