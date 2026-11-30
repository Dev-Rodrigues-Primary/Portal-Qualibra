const catalog = [
  {
    "id": 4,
    "dept": "Fiscal",
    "name": "Notas de compra",
    "unit": "nota",
    "cycles": 12,
    "minutes": null
  },
  {
    "id": 5,
    "dept": "Fiscal",
    "name": "Notas de venda",
    "unit": "nota",
    "cycles": 12,
    "minutes": null
  },
  {
    "id": 6,
    "dept": "Fiscal",
    "name": "Notas de devolução",
    "unit": "nota",
    "cycles": 12,
    "minutes": null
  },
  {
    "id": 7,
    "dept": "Fiscal",
    "name": "Notas de importação",
    "unit": "operação",
    "cycles": 12,
    "minutes": 60
  },
  {
    "id": 8,
    "dept": "Fiscal",
    "name": "PGDAS-D e DAS",
    "unit": "apuração",
    "cycles": 12,
    "minutes": null
  },
  {
    "id": 9,
    "dept": "Fiscal",
    "name": "SPED CONT com movimento a identificar",
    "unit": "entrega",
    "cycles": 12,
    "minutes": null
  },
  {
    "id": 10,
    "dept": "Fiscal",
    "name": "SPED CONT sem movimento a identificar",
    "unit": "entrega",
    "cycles": 12,
    "minutes": null
  },
  {
    "id": 11,
    "dept": "Fiscal",
    "name": "EFD ICMS/IPI com movimento",
    "unit": "entrega",
    "cycles": 12,
    "minutes": 60
  },
  {
    "id": 12,
    "dept": "Fiscal",
    "name": "EFD ICMS/IPI sem movimento",
    "unit": "entrega",
    "cycles": 12,
    "minutes": null
  },
  {
    "id": 13,
    "dept": "Fiscal",
    "name": "Classificação manual adicional de notas",
    "unit": "nota",
    "cycles": 12,
    "minutes": 2
  },
  {
    "id": 14,
    "dept": "Fiscal",
    "name": "Notas da prefeitura",
    "unit": "nota",
    "cycles": 12,
    "minutes": 6
  },
  {
    "id": 15,
    "dept": "Fiscal",
    "name": "PIS e Cofins no Lucro Real",
    "unit": "apuração",
    "cycles": 12,
    "minutes": 120
  },
  {
    "id": 16,
    "dept": "Fiscal",
    "name": "PIS e Cofins no Lucro Presumido",
    "unit": "apuração",
    "cycles": 12,
    "minutes": 30
  },
  {
    "id": 17,
    "dept": "Fiscal",
    "name": "Cupons ou NFC-e importados por lote",
    "unit": "lote",
    "cycles": 12,
    "minutes": 15
  },
  {
    "id": 18,
    "dept": "Fiscal",
    "name": "Serviços tomados e retenções",
    "unit": "nota",
    "cycles": 12,
    "minutes": 3
  },
  {
    "id": 19,
    "dept": "Fiscal",
    "name": "EFD-Reinf",
    "unit": "entrega",
    "cycles": 12,
    "minutes": 30
  },
  {
    "id": 20,
    "dept": "Fiscal",
    "name": "DCTFWeb consolidada e MIT",
    "unit": "entrega",
    "cycles": 12,
    "minutes": 30
  },
  {
    "id": 21,
    "dept": "Fiscal",
    "name": "ISS e declaração municipal",
    "unit": "município",
    "cycles": 12,
    "minutes": 20
  },
  {
    "id": 22,
    "dept": "Fiscal",
    "name": "ICMS ST DIFAL e IPI adicionais",
    "unit": "apuração",
    "cycles": 12,
    "minutes": 45
  },
  {
    "id": 23,
    "dept": "Fiscal",
    "name": "IRPJ e CSLL no Lucro Presumido",
    "unit": "apuração trimestral",
    "cycles": 4,
    "minutes": 45
  },
  {
    "id": 24,
    "dept": "Fiscal",
    "name": "IRPJ e CSLL no Lucro Real",
    "unit": "apuração",
    "cycles": 12,
    "minutes": 120
  },
  {
    "id": 25,
    "dept": "Fiscal",
    "name": "Revisão e fechamento fiscal",
    "unit": "fechamento",
    "cycles": 12,
    "minutes": 30
  },
  {
    "id": 26,
    "dept": "Fiscal",
    "name": "DEFIS",
    "unit": "entrega anual",
    "cycles": 1,
    "minutes": 60
  },
  {
    "id": 27,
    "dept": "DP e RH",
    "name": "Processamento da folha mensal",
    "unit": "pessoa",
    "cycles": 12,
    "minutes": 12
  },
  {
    "id": 28,
    "dept": "DP e RH",
    "name": "Pró-labore",
    "unit": "sócio",
    "cycles": 12,
    "minutes": 8
  },
  {
    "id": 29,
    "dept": "DP e RH",
    "name": "Estagiários e aprendizes fora da folha acima",
    "unit": "pessoa",
    "cycles": 12,
    "minutes": 10
  },
  {
    "id": 30,
    "dept": "DP e RH",
    "name": "Autônomos e RPA",
    "unit": "recibo",
    "cycles": 12,
    "minutes": 15
  },
  {
    "id": 31,
    "dept": "DP e RH",
    "name": "Admissão completa",
    "unit": "evento",
    "cycles": 12,
    "minutes": 45
  },
  {
    "id": 32,
    "dept": "DP e RH",
    "name": "Rescisão e conferência",
    "unit": "evento",
    "cycles": 12,
    "minutes": 75
  },
  {
    "id": 33,
    "dept": "DP e RH",
    "name": "Férias e conferência",
    "unit": "evento",
    "cycles": 12,
    "minutes": 25
  },
  {
    "id": 34,
    "dept": "DP e RH",
    "name": "Afastamento retorno e alteração cadastral",
    "unit": "evento",
    "cycles": 12,
    "minutes": 15
  },
  {
    "id": 35,
    "dept": "DP e RH",
    "name": "Variáveis e comissões adicionais",
    "unit": "pessoa",
    "cycles": 12,
    "minutes": 5
  },
  {
    "id": 36,
    "dept": "DP e RH",
    "name": "Tratamento manual do ponto",
    "unit": "pessoa",
    "cycles": 12,
    "minutes": 10
  },
  {
    "id": 37,
    "dept": "DP e RH",
    "name": "Administração de benefícios",
    "unit": "pessoa",
    "cycles": 12,
    "minutes": 5
  },
  {
    "id": 38,
    "dept": "DP e RH",
    "name": "eSocial fechamento e guias de FGTS",
    "unit": "fechamento",
    "cycles": 12,
    "minutes": 40
  },
  {
    "id": 39,
    "dept": "DP e RH",
    "name": "Eventos SST com dados de prestador",
    "unit": "evento",
    "cycles": 12,
    "minutes": 10
  },
  {
    "id": 40,
    "dept": "DP e RH",
    "name": "13º salário por pessoa ciclo completo",
    "unit": "pessoa",
    "cycles": 1,
    "minutes": 20
  },
  {
    "id": 41,
    "dept": "DP e RH",
    "name": "Atualização por convenção coletiva",
    "unit": "convenção",
    "cycles": 1,
    "minutes": 60
  },
  {
    "id": 42,
    "dept": "DP e RH",
    "name": "RH consultivo e atendimento especializado",
    "unit": "hora",
    "cycles": 12,
    "minutes": 60
  },
  {
    "id": 43,
    "dept": "Contábil",
    "name": "Conciliação bancária de transações",
    "unit": "transação",
    "cycles": 12,
    "minutes": 1
  },
  {
    "id": 44,
    "dept": "Contábil",
    "name": "Lançamento manual adicional",
    "unit": "lançamento",
    "cycles": 12,
    "minutes": 2
  },
  {
    "id": 45,
    "dept": "Contábil",
    "name": "Conferência de integração fiscal e folha",
    "unit": "lote",
    "cycles": 12,
    "minutes": 20
  },
  {
    "id": 46,
    "dept": "Contábil",
    "name": "Conciliação de clientes e fornecedores",
    "unit": "conta",
    "cycles": 12,
    "minutes": 8
  },
  {
    "id": 47,
    "dept": "Contábil",
    "name": "Empréstimos e financiamentos",
    "unit": "contrato",
    "cycles": 12,
    "minutes": 10
  },
  {
    "id": 48,
    "dept": "Contábil",
    "name": "Depreciação e conferência de imobilizado",
    "unit": "bem",
    "cycles": 12,
    "minutes": 2
  },
  {
    "id": 49,
    "dept": "Contábil",
    "name": "Aluguéis leasing e arrendamentos",
    "unit": "contrato",
    "cycles": 12,
    "minutes": 10
  },
  {
    "id": 50,
    "dept": "Contábil",
    "name": "Estoque e apuração de custo",
    "unit": "hora",
    "cycles": 12,
    "minutes": 60
  },
  {
    "id": 51,
    "dept": "Contábil",
    "name": "Moeda estrangeira e partes relacionadas",
    "unit": "hora",
    "cycles": 12,
    "minutes": 60
  },
  {
    "id": 52,
    "dept": "Contábil",
    "name": "Fechamento balancete e DRE",
    "unit": "fechamento",
    "cycles": 12,
    "minutes": 90
  },
  {
    "id": 53,
    "dept": "Contábil",
    "name": "Balanço e demonstrações anuais",
    "unit": "conjunto",
    "cycles": 1,
    "minutes": 180
  },
  {
    "id": 54,
    "dept": "Contábil",
    "name": "ECD se aplicável",
    "unit": "entrega",
    "cycles": 1,
    "minutes": 180
  },
  {
    "id": 55,
    "dept": "Contábil",
    "name": "ECF se aplicável",
    "unit": "entrega",
    "cycles": 1,
    "minutes": 240
  },
  {
    "id": 56,
    "dept": "Contábil",
    "name": "e-Lalur e-Lacs e ajustes do Lucro Real",
    "unit": "apuração",
    "cycles": 12,
    "minutes": 120
  },
  {
    "id": 57,
    "dept": "Atendimento",
    "name": "Atendimento geral e reuniões",
    "unit": "hora",
    "cycles": 12,
    "minutes": 60
  },
  {
    "id": 58,
    "dept": "Atendimento",
    "name": "Cobrança e organização de documentos",
    "unit": "hora",
    "cycles": 12,
    "minutes": 60
  }
];

const documentIds = [4, 5, 6, 7, 14, 17, 18];
export const documentRoutines = catalog.filter(routine => documentIds.includes(routine.id));
export const payrollRoutine = catalog.find(routine => routine.id === 27);
export const documentTypes = ['NF-e', 'NFS-e', 'NFC-e', 'CT-e', 'CT-e OS', 'MDF-e', 'NFCom', 'NF3e', 'CF-e/SAT', 'Outro'];

export default catalog;
