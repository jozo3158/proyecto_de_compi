/*
 * Analizador Léxico para SQL básico en memoria
 */

import java_cup.runtime.*;

%%

%class Lexer
%unicode
%cup
%line
%column

%{
    private Symbol symbol(int type) {
        return new Symbol(type, yyline + 1, yycolumn + 1);
    }

    private Symbol symbol(int type, Object value) {
        return new Symbol(type, yyline + 1, yycolumn + 1, value);
    }
%}

/* Macros */
Letra       = [a-zA-Z_]
Digito      = [0-9]
Identificador = {Letra}({Letra}|{Digito})*
Entero      = {Digito}+
Decimal     = {Digito}+"."{Digito}+
CadenaS     = \'([^\'\\]|\\.)*\'
CadenaD     = \"([^\"\\]|\\.)*\"
Espacio     = [ \t\r\n]+

%%

/* Palabras reservadas (case-insensitive) */
[cC][rR][eE][aA][tT][eE]       { return symbol(sym.CREATE); }
[dD][aA][tT][aA][bB][aA][sS][eE] { return symbol(sym.DATABASE); }
[uU][sS][eE]                   { return symbol(sym.USE); }
[tT][aA][bB][lL][eE]           { return symbol(sym.TABLE); }
[iI][nN][sS][eE][rR][tT]       { return symbol(sym.INSERT); }
[iI][nN][tT][oO]               { return symbol(sym.INTO); }
[vV][aA][lL][uU][eE][sS]       { return symbol(sym.VALUES); }
[sS][eE][lL][eE][cC][tT]       { return symbol(sym.SELECT); }
[fF][rR][oO][mM]               { return symbol(sym.FROM); }

[iI][nN][tT]                   { return symbol(sym.INT); }
[vV][aA][rR][cC][hH][aA][rR]   { return symbol(sym.VARCHAR); }

/* Símbolos */
"("   { return symbol(sym.LPAREN); }
")"   { return symbol(sym.RPAREN); }
","   { return symbol(sym.COMMA); }
";"   { return symbol(sym.SEMICOLON); }
"*"   { return symbol(sym.ASTERISK); }

/* Literales */
{Decimal}        { return symbol(sym.NUMBER, Double.parseDouble(yytext())); }
{Entero}         { return symbol(sym.NUMBER, Integer.parseInt(yytext())); }
{CadenaS}        { return symbol(sym.STRING, yytext()); }
{CadenaD}        { return symbol(sym.STRING, yytext()); }
{Identificador}  { return symbol(sym.ID, yytext()); }

/* Espacios y comentarios */
{Espacio}        { /* ignorar */ }
"--"[^\n]*       { /* comentario de línea */ }
"/*"([^*]|\*+[^/*])*\*+"/"  { /* comentario de bloque */ }

/* Error léxico */
[^]   {
    System.err.println("Error léxico en línea " + (yyline+1)
        + ", columna " + (yycolumn+1)
        + ": carácter no reconocido '" + yytext() + "'");
}
