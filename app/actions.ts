"use server"

import { parseHorasHtml, parseIDHtml, parseHistoricoHorasHtml } from "@/lib/html-parser"
import type { HorasEntry, IDEntry, HistoricoHorasEntry } from "@/lib/types"
import { redirect } from "next/navigation"

// Conteúdo dos arquivos HTML embutido diretamente para garantir o acesso no ambiente de preview
const HORAS_HTML_CONTENT = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
   <meta charset="UTF-8">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Dados de Horas Extras</title>
   <style>
       body {
           font-family: Arial, sans-serif;
           margin: 20px;
           background-color: #f4f4f4;
           color: #333;
       }
       .container {
           background-color: #fff;
           padding: 30px;
           border-radius: 8px;
           box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
           max-width: 900px;
           margin: 20px auto;
       }
       h1 {
           color: #4a90e2;
           margin-bottom: 20px;
           text-align: center;
       }
       table {
           width: 100%;
           border-collapse: collapse;
           margin-top: 20px;
       }
       th, td {
           border: 1px solid #ccc;
           padding: 10px;
           text-align: left;
           font-size: 14px;
       }
       th {
           background-color: #e0e0e0;
           font-weight: bold;
           color: #333;
           white-space: nowrap;
       }
       tr:nth-child(even) {
           background-color: #f9f9f9;
       }
       tr:hover {
           background-color: #f0f0f0;
       }
       /* Estilos para tornar as células editáveis */
       td[contenteditable="true"] {
           background-color: #fffacd; /* Fundo amarelo claro para células editáveis */
           border: 1px dashed #999;
       }
       .editable-info {
           font-size: 0.9em;
           color: #666;
           text-align: center;
           margin-top: 10px;
           margin-bottom: 20px;
       }
   </style>
</head>
<body>
   <div class="container">
       <h1>Tabela de Horas Extras dos Colaboradores</h1>
       <p class="editable-info">Clique duas vezes em qualquer célula da tabela para editar o conteúdo. As alterações não serão salvas permanentemente, pois este é um arquivo estático.</p>
       <table>
           <thead>
               <tr>
                   <th>CHAPA</th>
                   <th>Nome</th>
                   <th>Função</th>
                   <th>Líder</th>
                   <th>Turno</th>
                   <th>Status</th>
                   <th>Horas Positivas</th>
                   <th>Horas Negativas</th>
                   <th>Saldo Final</th>
               </tr>
           </thead>
           <tbody>
               <tr>
                   <td contenteditable="true">220001228</td>
                   <td contenteditable="true">GESILDO DA SILVA SOUZA</td>
                   <td contenteditable="true">Controlador de Movimentação</td>
                   <td contenteditable="true">Líder A</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Prioridade Folga</td>
                   <td contenteditable="true">+10:30</td>
                   <td contenteditable="true">-02:00</td>
                   <td contenteditable="true">+08:30</td>
               </tr>
               <tr>
                   <td contenteditable="true">220000792</td>
                   <td contenteditable="true">RENATO MOTA SILVA</td>
                   <td contenteditable="true">Operador de Empilhadeira II</td>
                   <td contenteditable="true">Líder B</td>
                   <td contenteditable="true">Tarde</td>
                   <td contenteditable="true">Dar Folga a Funcionário</td>
                   <td contenteditable="true">+05:00</td>
                   <td contenteditable="true">-01:30</td>
                   <td contenteditable="true">+03:30</td>
               </tr>
               <tr>
                   <td contenteditable="true">220000724</td>
                   <td contenteditable="true">ADILSON SANTOS CONCEICAO</td>
                   <td contenteditable="true">Operador de Empilhadeira II</td>
                   <td contenteditable="true">Líder C</td>
                   <td contenteditable="true">Noite</td>
                   <td contenteditable="true">Colaborador Negativo</td>
                   <td contenteditable="true">+01:00</td>
                   <td contenteditable="true">-04:00</td>
                   <td contenteditable="true">-03:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001642</td>
                   <td contenteditable="true">JOSEANDRO CARNEIRO DAS VIRGENS</td>
                   <td contenteditable="true">Operador de Transpaleteira</td>
                   <td contenteditable="true">Líder A</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Prioridade Folga</td>
                   <td contenteditable="true">+12:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+12:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220000790</td>
                   <td contenteditable="true">LUCIANO FERREIRA LUCIO</td>
                   <td contenteditable="true">Operador de Empilhadeira II</td>
                   <td contenteditable="true">Líder B</td>
                   <td contenteditable="true">Tarde</td>
                   <td contenteditable="true">Dar Folga a Funcionário</td>
                   <td contenteditable="true">+03:45</td>
                   <td contenteditable="true">-00:15</td>
                   <td contenteditable="true">+03:30</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001554</td>
                   <td contenteditable="true">CESAR DIAS CHAGAS</td>
                   <td contenteditable="true">Operador de Empilhadeira I</td>
                   <td contenteditable="true">Líder C</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Colaborador Negativo</td>
                   <td contenteditable="true">+00:00</td>
                   <td contenteditable="true">-05:00</td>
                   <td contenteditable="true">-05:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001889</td>
                   <td contenteditable="true">GABRIEL SANTOS DE OLIVEIRA</td>
                   <td contenteditable="true">Conferente I</td>
                   <td contenteditable="true">Líder A</td>
                   <td contenteditable="true">Tarde</td>
                   <td content="true">Normal</td>
                   <td contenteditable="true">+01:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+01:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001893</td>
                   <td contenteditable="true">JONATAS FERREIRA DOS SANTOS</td>
                   <td contenteditable="true">Ajudante de Armazém</td>
                   <td contenteditable="true">Líder B</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Prioridade Folga</td>
                   <td contenteditable="true">+08:00</td>
                   <td contenteditable="true">-01:00</td>
                   <td contenteditable="true">+07:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220000764</td>
                   <td contenteditable="true">EDVALDO PEREIRA LOPES</td>
                   <td contenteditable="true">Operador de Transpaleteira</td>
                   <td contenteditable="true">Líder C</td>
                   <td contenteditable="true">Noite</td>
                   <td contenteditable="true">Dar Folga a Funcionário</td>
                   <td contenteditable="true">+04:00</td>
                   <td contenteditable="true">-00:30</td>
                   <td contenteditable="true">+03:30</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001388</td>
                   <td contenteditable="true">RAIMUNDO DE ARAUJO SOUZA FILHO</td>
                   <td contenteditable="true">Operador de Empilhadeira I</td>
                   <td contenteditable="true">Líder A</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Colaborador Negativo</td>
                   <td contenteditable="true">+00:00</td>
                   <td contenteditable="true">-02:00</td>
                   <td contenteditable="true">-02:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001735</td>
                   <td contenteditable="true">MILTON DE SANTANA CRUZ</td>
                   <td contenteditable="true">Ajudante de Armazém</td>
                   <td contenteditable="true">Líder B</td>
                   <td contenteditable="true">Tarde</td>
                   <td contenteditable="true">Normal</td>
                   <td contenteditable="true">+02:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+02:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220000723</td>
                   <td contenteditable="true">RAUL ALBIANE SILVA MARQUES</td>
                   <td contenteditable="true">Analista de Logística Jr</td>
                   <td contenteditable="true">Líder C</td>
                   <td contenteditable="true">Noite</td>
                   <td contenteditable="true">Prioridade Folga</td>
                   <td contenteditable="true">+09:00</td>
                   <td contenteditable="true">-01:00</td>
                   <td contenteditable="true">+08:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001150</td>
                   <td contenteditable="true">OSMAR PEREIRA SANTOS</td>
                   <td contenteditable="true">Controlador de Movimentação</td>
                   <td contenteditable="true">Líder A</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Dar Folga a Funcionário</td>
                   <td contenteditable="true">+06:00</td>
                   <td contenteditable="true">-00:45</td>
                   <td contenteditable="true">+05:15</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001646</td>
                   <td contenteditable="true">DORIVAL SOARES NETO</td>
                   <td contenteditable="true">Conferente I</td>
                   <td contenteditable="true">Líder B</td>
                   <td contenteditable="true">Tarde</td>
                   <td contenteditable="true">Colaborador Negativo</td>
                   <td contenteditable="true">+00:00</td>
                   <td contenteditable="true">-03:00</td>
                   <td contenteditable="true">-03:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220000786</td>
                   <td contenteditable="true">GILSON SOUSA SANTOS</td>
                   <td contenteditable="true">Conferente II</td>
                   <td contenteditable="true">Líader C</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Normal</td>
                   <td contenteditable="true">+01:30</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+01:30</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001965</td>
                   <td contenteditable="true">CLEDSON DE JESUS SOUSA</td>
                   <td contenteditable="true">Ajudante de Armazém</td>
                   <td contenteditable="true">Líder A</td>
                   <td contenteditable="true">Tarde</td>
                   <td contenteditable="true">Prioridade Folga</td>
                   <td contenteditable="true">+07:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+07:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">20001286</td>
                   <td contenteditable="true">ANDRE LUIS SANTANA SENA</td>
                   <td contenteditable="true">Assistente de Logística</td>
                   <td contenteditable="true">Líder B</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Dar Folga a Funcionário</td>
                   <td contenteditable="true">+04:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+04:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001041</td>
                   <td contenteditable="true">ADRIANO HILARIO DOS SANTOS</td>
                   <td contenteditable="true">Conferente II</td>
                   <td contenteditable="true">Líder C</td>
                   <td contenteditable="true">Tarde</td>
                   <td contenteditable="true">Colaborador Negativo</td>
                   <td contenteditable="true">+00:00</td>
                   <td contenteditable="true">-01:00</td>
                   <td contenteditable="true">-01:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001796</td>
                   <td contenteditable="true">SAMARA DA SILVA VILA NOVA</td>
                   <td contenteditable="true">Conferente I</td>
                   <td contenteditable="true">Líder A</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Normal</td>
                   <td contenteditable="true">+02:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+02:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001809</td>
                   <td contenteditable="true">JAIME OLIVEIRA DE CARVALHO</td>
                   <td contenteditable="true">Conferente I</td>
                   <td contenteditable="true">Líder B</td>
                   <td contenteditable="true">Tarde</td>
                   <td contenteditable="true">Prioridade Folga</td>
                   <td contenteditable="true">+11:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+11:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001387</td>
                   <td contenteditable="true">GILSON SILVA DOS SANTOS</td>
                   <td contenteditable="true">Operador de Transpaleteira</td>
                   <td contenteditable="true">Líder C</td>
                   <td contenteditable="true">Noite</td>
                   <td contenteditable="true">Dar Folga a Funcionário</td>
                   <td contenteditable="true">+05:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+05:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001397</td>
                   <td contenteditable="true">ROBERVAL DE SOUSA SANTANA</td>
                   <td contenteditable="true">Conferente I</td>
                   <td contenteditable="true">Líder A</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Colaborador Negativo</td>
                   <td contenteditable="true">+00:00</td>
                   <td contenteditable="true">-02:30</td>
                   <td contenteditable="true">-02:30</td>
               </tr>
               <tr>
                   <td contenteditable="true">220000756</td>
                   <td contenteditable="true">RODRIGO SOUSA SANTOS</td>
                   <td contenteditable="true">Analista de Logística Jr</td>
                   <td contenteditable="true">Líder B</td>
                   <td contenteditable="true">Tarde</td>
                   <td contenteditable="true">Normal</td>
                   <td contenteditable="true">+03:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+03:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001446</td>
                   <td contenteditable="true">GEOVANE SANTANA ALVES</td>
                   <td contenteditable="true">Conferente I</td>
                   <td contenteditable="true">Líder C</td>
                   <td contenteditable="true">Manhã</td>
                   <td contenteditable="true">Prioridade Folga</td>
                   <td contenteditable="true">+10:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+10:00</td>
               </tr>
               <tr>
                   <td contenteditable="true">220001827</td>
                   <td contenteditable="true">MAILSON GUEDES DA SILVA</td>
                   <td contenteditable="true">Conferente I</td>
                   <td contenteditable="true">Líder A</td>
                   <td contenteditable="true">Tarde</td>
                   <td contenteditable="true">Dar Folga a Funcionário</td>
                   <td contenteditable="true">+06:00</td>
                   <td contenteditable="true">-00:00</td>
                   <td contenteditable="true">+06:00</td>
               </tr>
           </tbody>
       </table>
   </div>
</body>
</html>`

const ID_HTML_CONTENT = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
   <meta charset="UTF-8">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Dados de Identificação</title>
   <style>
       body {
           font-family: Arial, sans-serif;
           margin: 20px;
           background-color: #f4f4f4;
           color: #333;
       }
       .container {
           background-color: #fff;
           padding: 30px;
           border-radius: 8px;
           box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
           max-width: 800px;
           margin: 20px auto;
       }
       h1 {
           color: #4a90e2;
           margin-bottom: 20px;
           text-align: center;
       }
       table {
           width: 100%;
           border-collapse: collapse;
           margin-top: 20px;
       }
       th, td {
           border: 1px solid #ccc;
           padding: 10px;
           text-align: left;
           font-size: 14px;
       }
       th {
           background-color: #e0e0e0;
           font-weight: bold;
           color: #333;
           white-space: nowrap;
       }
       tr:nth-child(even) {
           background-color: #f9f9f9;
       }
       tr:hover {
           background-color: #f0f0f0;
       }
       /* Estilos para tornar a tabela editável */
       td[contenteditable="true"] {
           background-color: #fffacd; /* Light yellow background for editable cells */
           border: 1px dashed #999;
       }
       .editable-info {
           font-size: 0.9em;
           color: #666;
           text-align: center;
           margin-top: 10px;
       }
   </style>
</head>
<body>
   <div class="container">
       <h1>Tabela de Identificação de Colaboradores</h1>
       <p class="editable-info">Clique duas vezes em qualquer célula da tabela para editar o conteúdo.</p>
       <table>
           <thead>
               <tr>
                   <th>CHAPA</th>
                   <th>ID</th>
                   <th>Nome</th>
               </tr>
           </thead>
           <tbody>
               <tr contenteditable="true">
                   <td>220001228</td>
                   <td>G1228</td>
                   <td>GESILDO DA SILVA SOUZA</td>
               </tr>
               <tr contenteditable="true">
                   <td>220000792</td>
                   <td>R0792</td>
                   <td>RENATO MOTA SILVA</td>
               </tr>
               <tr contenteditable="true">
                   <td>220000724</td>
                   <td>A0724</td>
                   <td>ADILSON SANTOS CONCEICAO</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001642</td>
                   <td>J1642</td>
                   <td>JOSEANDRO CARNEIRO DAS VIRGENS</td>
               </tr>
               <tr contenteditable="true">
                   <td>220000790</td>
                   <td>L0790</td>
                   <td>LUCIANO FERREIRA LUCIO</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001554</td>
                   <td>C1554</td>
                   <td>CESAR DIAS CHAGAS</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001889</td>
                   <td>G1889</td>
                   <td>GABRIEL SANTOS DE OLIVEIRA</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001893</td>
                   <td>J1893</td>
                   <td>JONATAS FERREIRA DOS SANTOS</td>
               </tr>
               <tr contenteditable="true">
                   <td>220000764</td>
                   <td>E0764</td>
                   <td>EDVALDO PEREIRA LOPES</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001388</td>
                   <td>R1388</td>
                   <td>RAIMUNDO DE ARAUJO SOUZA FILHO</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001735</td>
                   <td>M1735</td>
                   <td>MILTON DE SANTANA CRUZ</td>
               </tr>
               <tr contenteditable="true">
                   <td>220000723</td>
                   <td>R0723</td>
                   <td>RAUL ALBIANE SILVA MARQUES</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001150</td>
                   <td>O1150</td>
                   <td>OSMAR PEREIRA SANTOS</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001646</td>
                   <td>D1646</td>
                   <td>DORIVAL SOARES NETO</td>
               </tr>
               <tr contenteditable="true">
                   <td>220000786</td>
                   <td>G0786</td>
                   <td>GILSON SOUSA SANTOS</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001965</td>
                   <td>C1965</td>
                   <td>CLEDSON DE JESUS SOUSA</td>
               </tr>
               <tr contenteditable="true">
                   <td>20001286</td>
                   <td>A1286</td>
                   <td>ANDRE LUIS SANTANA SENA</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001041</td>
                   <td>A1041</td>
                   <td>ADRIANO HILARIO DOS SANTOS</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001796</td>
                   <td>S1796</td>
                   <td>SAMARA DA SILVA VILA NOVA</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001809</td>
                   <td>J1809</td>
                   <td>JAIME OLIVEIRA DE CARVALHO</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001387</td>
                   <td>G1387</td>
                   <td>GILSON SILVA DOS SANTOS</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001397</td>
                   <td>R1397</td>
                   <td>ROBERVAL DE SOUSA SANTANA</td>
               </tr>
               <tr contenteditable="true">
                   <td>220000756</td>
                   <td>R0756</td>
                   <td>RODRIGO SOUSA SANTOS</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001446</td>
                   <td>G1446</td>
                   <td>GEOVANE SANTANA ALVES</td>
               </tr>
               <tr contenteditable="true">
                   <td>220001827</td>
                   <td>M1827</td>
                   <td>MAILSON GUEDES DA SILVA</td>
               </tr>
           </tbody>
       </table>
   </div>
</body>
</html>`

const HISTORICO_HORAS_HTML_CONTENT = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
   <meta charset="UTF-8">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Histórico de Horas Extras</title>
   <style>
       body {
           font-family: Arial, sans-serif;
           margin: 20px;
           background-color: #f4f4f4;
           color: #333;
       }
       .container {
           background-color: #fff;
           padding: 30px;
           border-radius: 8px;
           box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
           max-width: 900px;
           margin: 20px auto;
       }
       h1 {
           color: #4a90e2;
           margin-bottom: 20px;
           text-align: center;
       }
       table {
           width: 100%;
           border-collapse: collapse;
           margin-top: 20px;
       }
       th, td {
           border: 1px solid #ccc;
           padding: 10px;
           text-align: left;
           font-size: 14px;
       }
       th {
           background-color: #e0e0e0;
           font-weight: bold;
           color: #333;
           white-space: nowrap;
       }
       tr:nth-child(even) {
           background-color: #f9f9f9;
       }
       tr:hover {
           background-color: #f0f0f0;
       }
   </style>
</head>
<body>
   <div class="container">
       <h1>Histórico de Horas Extras dos Colaboradores</h1>
       <table>
           <thead>
               <tr>
                   <th>CHAPA</th>
                   <th>Período</th>
                   <th>Horas Positivas</th>
                   <th>Horas Negativas</th>
                   <th>Saldo Final</th>
               </tr>
           </thead>
           <tbody>
               <!-- Dados para CHAPA 220001228 (GESILDO DA SILVA SOUZA) -->
               <tr>
                   <td>220001228</td>
                   <td>Jan/2023</td>
                   <td>+10:30</td>
                   <td>-02:00</td>
                   <td>+08:30</td>
               </tr>
               <tr>
                   <td>220001228</td>
                   <td>Fev/2023</td>
                   <td>+05:00</td>
                   <td>-01:00</td>
                   <td>+04:00</td>
               </tr>
               <tr>
                   <td>220001228</td>
                   <td>Mar/2023</td>
                   <td>+03:00</td>
                   <td>-00:30</td>
                   <td>+02:30</td>
               </tr>
               <tr>
                   <td>220001228</td>
                   <td>Abr/2023</td>
                   <td>+07:00</td>
                   <td>-01:00</td>
                   <td>+06:00</td>
               </tr>
               <tr>
                   <td>220001228</td>
                   <td>Mai/2023</td>
                   <td>+02:00</td>
                   <td>-03:00</td>
                   <td>-01:00</td>
               </tr>
               <tr>
                   <td>220001228</td>
                   <td>Jun/2023</td>
                   <td>+04:00</td>
                   <td>-00:00</td>
                   <td>+04:00</td>
               </tr>

               <!-- Dados para CHAPA 220000792 (RENATO MOTA SILVA) -->
               <tr>
                   <td>220000792</td>
                   <td>Jan/2023</td>
                   <td>+05:00</td>
                   <td>-01:30</td>
                   <td>+03:30</td>
               </tr>
               <tr>
                   <td>220000792</td>
                   <td>Fev/2023</td>
                   <td>+02:00</td>
                   <td>-00:00</td>
                   <td>+02:00</td>
               </tr>
               <tr>
                   <td>220000792</td>
                   <td>Mar/2023</td>
                   <td>+01:00</td>
                   <td>-02:00</td>
                   <td>-01:00</td>
               </tr>

               <!-- Dados para CHAPA 220000724 (ADILSON SANTOS CONCEICAO) -->
               <tr>
                   <td>220000724</td>
                   <td>Jan/2023</td>
                   <td>+01:00</td>
                   <td>-04:00</td>
                   <td>-03:00</td>
               </tr>
               <tr>
                   <td>220000724</td>
                   <td>Fev/2023</td>
                   <td>+00:00</td>
                   <td>-02:00</td>
                   <td>-02:00</td>
               </tr>
               <tr>
                   <td>220000724</td>
                   <td>Mar/2023</td>
                   <td>+00:00</td>
                   <td>-01:00</td>
                   <td>-01:00</td>
               </tr>
           </tbody>
       </table>
   </div>
</body>
</html>`

/**
 * Fetches and parses horas.html to find data for a specific 'chapa'.
 * @param chapa The 'número da chapa' to search for.
 * @returns The HorasEntry object if found, otherwise null.
 */
export async function getHorasData(chapa: string): Promise<HorasEntry | null> {
  try {
    console.log(`getHorasData: Usando conteúdo HTML embutido para horas.`)
    const data = await parseHorasHtml(HORAS_HTML_CONTENT)
    const foundEntry = data.find((entry) => entry.chapa === chapa)
    if (!foundEntry) {
      console.log(`getHorasData: Chapa ${chapa} não encontrada nos dados de horas extras.`)
    }
    return foundEntry || null
  } catch (error) {
    console.error("getHorasData: Erro ao analisar horas.html a partir do conteúdo embutido:", error)
    return null
  }
}

/**
 * Fetches and parses ID.html to find data for a specific 'chapa' and 'id'.
 * @param chapa The 'número da chapa' to search for.
 * @param id The 'ID' to search for.
 * @returns The IDEntry object if found, otherwise null.
 */
export async function getIDData(chapa: string, id: string): Promise<IDEntry | null> {
  try {
    console.log(`getIDData: Usando conteúdo HTML embutido para ID.`)
    const data = await parseIDHtml(ID_HTML_CONTENT)
    const foundEntry = data.find((entry) => entry.chapa === chapa && entry.id.toLowerCase() === id.toLowerCase())
    if (!foundEntry) {
      console.log(`getIDData: Chapa ${chapa} com ID ${id} não encontrada ou não corresponde nos dados de ID.`)
    }
    return foundEntry || null
  } catch (error) {
    console.error("getIDData: Erro ao analisar ID.html a partir do conteúdo embutido:", error)
    return null
  }
}

/**
 * Fetches and parses ID.html to get all identification data.
 * This is for the admin interface.
 * @returns An array of all IDEntry objects.
 */
export async function getAllIDData(): Promise<IDEntry[]> {
  try {
    console.log(`getAllIDData: Usando conteúdo HTML embutido para todos os IDs.`)
    const data = await parseIDHtml(ID_HTML_CONTENT)
    return data
  } catch (error) {
    console.error("getAllIDData: Erro ao analisar todos os dados de ID.html a partir do conteúdo embutido:", error)
    return []
  }
}

/**
 * Fetches and parses horas.html to get all hours data.
 * This is for the admin interface.
 * @returns An array of all HorasEntry objects.
 */
export async function getAllHorasData(): Promise<HorasEntry[]> {
  try {
    console.log(`getAllHorasData: Usando conteúdo HTML embutido para todas as horas.`)
    const data = await parseHorasHtml(HORAS_HTML_CONTENT)
    return data
  } catch (error) {
    console.error(
      "getAllHorasData: Erro ao analisar todos os dados de horas.html a partir do conteúdo embutido:",
      error,
    )
    return []
  }
}

/**
 * Fetches and parses historico-horas.html to find historical data for a specific 'chapa'.
 * @param chapa The 'número da chapa' to search for.
 * @returns An array of HistoricoHorasEntry objects for the given chapa.
 */
export async function getHistoricoHorasData(chapa: string): Promise<HistoricoHorasEntry[]> {
  try {
    console.log(`getHistoricoHorasData: Usando conteúdo HTML embutido para histórico de horas.`)
    const allData = await parseHistoricoHorasHtml(HISTORICO_HORAS_HTML_CONTENT)
    const filteredData = allData.filter((entry) => entry.chapa === chapa)
    if (filteredData.length === 0) {
      console.log(`getHistoricoHorasData: Nenhuma entrada de histórico encontrada para a chapa ${chapa}.`)
    }
    return filteredData
  } catch (error) {
    console.error("getHistoricoHorasData: Erro ao analisar historico-horas.html a partir do conteúdo embutido:", error)
    return []
  }
}

/**
 * Fetches combined data for the Extrato page (current hours info + historical hours).
 * @param chapa The 'número da chapa' to search for.
 * @returns An object containing HorasEntry and HistoricoHorasEntry array.
 */
export async function getExtratoData(
  chapa: string,
): Promise<{ currentHoras: HorasEntry | null; historico: HistoricoHorasEntry[] }> {
  const currentHoras = await getHorasData(chapa)
  const historico = await getHistoricoHorasData(chapa)
  return { currentHoras, historico }
}

/**
 * Server Action to handle the submission of 'número da chapa'.
 * Validates the chapa and redirects or returns an error.
 * @param prevState The previous state from useFormState.
 * @param formData The form data containing the 'chapa'.
 * @returns An object with an error message or null if successful.
 */
export async function submitChapa(prevState: { error: string | null }, formData: FormData) {
  const chapa = formData.get("chapa") as string
  if (!chapa) {
    return { error: "Número da Chapa é obrigatório." }
  }

  const horasData = await getHorasData(chapa)

  if (!horasData) {
    return { error: `Chapa "${chapa}" não encontrada. Por favor, verifique e tente novamente.` }
  }

  // If chapa is found, redirect to the horas-result page
  redirect(`/horas-result?chapa=${chapa}`)
}

/**
 * Server Action to handle the submission of 'ID'.
 * Redirects to the id-result page with chapa and id as query parameters.
 * @param formData The form data containing the 'chapa' (hidden) and 'id'.
 */
export async function submitID(formData: FormData) {
  const chapa = formData.get("chapa") as string // Retrieve chapa from hidden input
  const id = formData.get("id") as string
  if (!id) {
    return { error: "ID é obrigatório." }
  }
  redirect(`/id-result?chapa=${chapa}&id=${id}`)
}

/**
 * Placeholder Server Action to save HorasEntry data.
 * In a real application, this would interact with a database.
 * @param horasData An array of HorasEntry objects to save.
 * @returns A success/error message.
 */
export async function saveHorasData(horasData: HorasEntry[]): Promise<{ success: boolean; message: string }> {
  console.log("Simulando salvamento de dados de horas:", horasData)
  // Aqui você integraria com seu banco de dados (ex: Supabase, Neon)
  // Por enquanto, apenas simula o sucesso.
  return { success: true, message: "Dados de horas 'salvos' (apenas no console, não persistidos)." }
}

/**
 * Placeholder Server Action to save IDEntry data.
 * In a real application, this would interact with a database.
 * @param idData An array of IDEntry objects to save.
 * @returns A success/error message.
 */
export async function saveIDData(idData: IDEntry[]): Promise<{ success: boolean; message: string }> {
  console.log("Simulando salvamento de dados de ID:", idData)
  // Aqui você integraria com seu banco de dados (ex: Supabase, Neon)
  // Por enquanto, apenas simula o sucesso.
  return { success: true, message: "Dados de ID 'salvos' (apenas no console, não persistidos)." }
}
