# MedConnect integrado

O Express serve as páginas e a API no mesmo endereço. Pacientes, agendamentos e prontuários são gravados no MongoDB.

## Executar no Windows

1. Extraia o ZIP e abra o PowerShell na pasta `MedConnect`.
2. Use Node.js 24 e um MongoDB 6 ou superior. O ZIP inclui as dependências Node.js que vieram no back-end original. Para reinstalá-las, execute `npm ci`.
3. Crie a configuração local com `Copy-Item .env.example .env`. O exemplo aponta para um MongoDB local na porta 27017. Se usar outro MongoDB, ajuste `MONGO_URI` no arquivo `.env`. Para usar cadastros existentes, informe a conexão e o nome do banco correspondentes.
4. Execute `npm start` e abra `http://127.0.0.1:5000`. Se mudar `PORT`, use o endereço mostrado no terminal.

## Primeiro acesso

Entre com o e-mail e a senha de um médico ativo já cadastrado. Em um banco vazio, deixe o servidor rodando e execute o exemplo abaixo em outro PowerShell. Use CRM e e-mail de teste únicos. O comando usa a rota de cadastro original, que grava a senha como hash.

```powershell
$credencial = Get-Credential -Message 'Informe o e-mail e a senha do médico de teste'
$dados = @{
    nome = 'Medico de Teste'
    crm = '123456'
    ufCrm = 'SP'
    especialidade = 'Clinica Geral'
    email = $credencial.UserName
    senha = $credencial.GetNetworkCredential().Password
} | ConvertTo-Json
Invoke-RestMethod -Uri 'http://127.0.0.1:5000/api/medicos' -Method Post -ContentType 'application/json' -Body $dados
Remove-Variable dados,credencial
```

Depois do login, cadastre um paciente, agende uma consulta futura e registre um atendimento. O prontuário é criado ao salvar o primeiro atendimento. Os atendimentos seguintes entram no histórico do paciente. A desativação de um paciente preserva os registros já gravados no banco.

A integração usa a API original para dados e o login para abrir as telas. As rotas de dados continuam sem autorização por usuário no servidor. Use o projeto localmente e com dados de teste. Dados que o front-end antigo gravou no navegador requerem uma migração separada.
