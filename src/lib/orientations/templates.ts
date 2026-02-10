export type OrientationId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type OrientationRenderVars = {
  data: string;
  empresa: string;
  mentor: string;
  trimestre: string;
};

export type OrientationSectionTemplate = {
  heading: string;
  body: string[];
};

export type OrientationTemplate = {
  id: OrientationId;
  title: string;
  sections: OrientationSectionTemplate[];
  cycleRule?: string;
};

export function applyVars(input: string, vars: OrientationRenderVars): string {
  return input
    .replaceAll("{{data}}", vars.data)
    .replaceAll("{{empresa}}", vars.empresa)
    .replaceAll("{{mentor}}", vars.mentor)
    .replaceAll("{{trimestre}}", vars.trimestre);
}

export function renderTemplate(tpl: OrientationTemplate, vars: OrientationRenderVars) {
  return {
    id: tpl.id,
    title: applyVars(tpl.title, vars),
    sections: tpl.sections.map((s) => ({
      heading: applyVars(s.heading, vars),
      body: s.body.map((p) => applyVars(p, vars)),
    })),
    cycleRule: tpl.cycleRule ? applyVars(tpl.cycleRule, vars) : undefined,
  };
}

export const ORIENTATION_TEMPLATES = {
  o1_north_insufficient: {
    id: 1,
    title: "ORIENTAÇÃO 1 — NORTE INSUFICIENTE (TRAVA GLOBAL)",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "Sua maior trava hoje não é execução. É direção.",
          "O diagnóstico mostra que o negócio está operando sem um Norte suficientemente claro e defendido. Isso significa que decisões estão sendo tomadas por pressão, urgência ou oportunidade — e não por critério.",
          "Enquanto o Norte não estiver sólido: conteúdo vira esforço sem coerência, vendas ficam inconsistentes e a gestão entra em conflito interno.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Prioridade absoluta agora: consolidar posicionamento, proposta de valor, audiência e a decisão estratégica do ciclo.",
          "Antes de tentar vender mais, escalar ou organizar a operação, é essencial alinhar para onde este negócio vai — e o que ele não vai fazer.",
        ],
      },
    ],
    cycleRule:
      "🔒 REGRA DO CICLO: nenhuma iniciativa nova entra se ela não fortalecer (ou pelo menos proteger) o NORTE.",
  } satisfies OrientationTemplate,

  o2_weakest_cardinal_leste: {
    id: 2,
    title: "ORIENTAÇÃO 2 — CARDEAL MAIS FRACO (FOCO TÁTICO): LESTE",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "O principal gargalo do seu crescimento hoje é a forma como o mercado entende o seu negócio.",
          "Apesar de existir direção estratégica, o diagnóstico mostra que a comunicação não está traduzindo isso com clareza.",
          "Os sinais disso são: mensagem confusa ou dependente de explicação manual, conteúdo sem função clara e tráfego/conteúdo que amplifica esforço, não resultado.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Foco do próximo ciclo: organizar presença, mensagem e conteúdo para que o mercado entenda, deseje e avance sozinho.",
          "Não é sobre postar mais. É sobre comunicar melhor.",
        ],
      },
    ],
    cycleRule:
      "🔒 REGRA DO CICLO: nenhuma ação de crescimento será iniciada se ela não aumentar clareza.",
  } satisfies OrientationTemplate,

  o2_weakest_cardinal_oeste: {
    id: 2,
    title: "ORIENTAÇÃO 2 — CARDEAL MAIS FRACO (FOCO TÁTICO): OESTE",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "O gargalo hoje não é valor — é conversão consistente.",
          "O diagnóstico indica venda acontecendo no improviso (ou com dependência alta do dono), sem processo que transforme demanda em receita previsível.",
          "Isso faz o crescimento oscilar e aumenta o custo emocional da execução.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Foco do ciclo: organizar oferta, processo comercial (rotina + follow-up) e critérios de conversão.",
          "Vender mais sem sistema só aumenta caos. Primeiro, sistema. Depois, volume.",
        ],
      },
    ],
    cycleRule:
      "🔒 REGRA DO CICLO: nenhuma campanha entra sem processo de atendimento e follow-up definido.",
  } satisfies OrientationTemplate,

  o2_weakest_cardinal_sul: {
    id: 2,
    title: "ORIENTAÇÃO 2 — CARDEAL MAIS FRACO (FOCO TÁTICO): SUL",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "O negócio até anda — mas não sustenta com previsibilidade.",
          "O diagnóstico mostra governo frágil: decisões reativas, dependência de pessoas-chave e pouca estrutura para segurar crescimento sem quebrar energia, time e caixa.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Foco imediato: criar governo, rituais e critérios claros. Transformar esforço em processo.",
          "Escalar sem Sul forte não é ambição. É risco.",
        ],
      },
    ],
    cycleRule:
      "🔒 REGRA DO CICLO: nenhuma expansão entra se aumentar dependência do dono ou do improviso.",
  } satisfies OrientationTemplate,

  o2_weakest_cardinal_norte: {
    id: 2,
    title: "ORIENTAÇÃO 2 — CARDEAL MAIS FRACO (FOCO TÁTICO): NORTE",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "Existe movimento, mas falta critério para decidir — e isso contamina o resto do sistema.",
          "O diagnóstico indica incoerência entre posicionamento, proposta de valor, audiência e decisão estratégica do ciclo.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Foco do ciclo: consolidar o Norte (o que é, para quem é, por que compra e qual a prioridade do trimestre).",
          "Sem isso, conteúdo vira esforço e vendas viram tentativa.",
        ],
      },
    ],
    cycleRule:
      "🔒 REGRA DO CICLO: tudo que não reforçar foco, será pausado.",
  } satisfies OrientationTemplate,

  o3_misalignment: {
    id: 3,
    title: "ORIENTAÇÃO 3 — DESALINHAMENTO ENTRE CARDEAIS",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "O seu negócio não está fraco — ele está desalinhado.",
          "O diagnóstico mostra sistemas fortes isoladamente, mas que não conversam entre si. Ex.: bom conteúdo que não vira venda, venda que gera sobrecarga operacional, crescimento que aumenta ansiedade.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Prioridade agora: alinhar NORTE, LESTE, OESTE e SUL para trabalhar na mesma direção.",
          "Crescimento sustentável não vem de otimizar partes soltas, mas de integrar o sistema.",
        ],
      },
    ],
  } satisfies OrientationTemplate,

  o4_execution_without_governance: {
    id: 4,
    title: "ORIENTAÇÃO 4 — EXECUÇÃO SEM GOVERNO (RISCO DE COLAPSO)",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "Seu negócio cresce na força do braço — e isso tem prazo de validade.",
          "O diagnóstico mostra capacidade de vender e/ou se comunicar, mas sem estruturas que sustentem o crescimento.",
          "Os riscos aqui são claros: dependência excessiva de pessoas-chave, decisões centralizadas e reativas, escala que aumenta caos, não resultado.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Foco imediato: criar governo, rituais, processos e critérios claros.",
          "Escalar sem Sul forte não é ambição. É risco.",
        ],
      },
    ],
  } satisfies OrientationTemplate,

  o5_scale_ready: {
    id: 5,
    title: "ORIENTAÇÃO 5 — POTENCIAL DE ESCALA (CENÁRIO MADURO)",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "Seu negócio está estruturalmente pronto para escalar.",
          "O diagnóstico mostra clareza estratégica, boa comunicação, sistema de vendas funcional e base de gestão consistente.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Aqui, o foco não é correção. É otimização e alavancagem: refinar decisões, automatizar pontos-chave e aumentar previsibilidade.",
          "Agora, cada ajuste gera multiplicação.",
        ],
      },
    ],
  } satisfies OrientationTemplate,

  o6_false_control: {
    id: 6,
    title: "ORIENTAÇÃO 6 — FALSA SENSAÇÃO DE CONTROLE",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "O negócio parece sob controle — mas está operando no improviso.",
          "O diagnóstico mostra que muito depende da sua presença, energia e decisão diária. Isso cria fadiga, ansiedade e dificuldade de crescimento consistente.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Foco do ciclo: transformar decisões em sistema e esforço em processo.",
          "Controle real não é estar em tudo. É não ser necessário em tudo.",
        ],
      },
    ],
  } satisfies OrientationTemplate,

  o7_dispersion: {
    id: 7,
    title: "ORIENTAÇÃO 7 — ALERTA DE DISPERSÃO",
    sections: [
      {
        heading: "📍 O QUE IDENTIFICAMOS",
        body: [
          "O maior inimigo do seu crescimento hoje é a dispersão.",
          "O diagnóstico mostra energia espalhada, múltiplas frentes abertas e dificuldade de dizer “não”. Isso não é falta de capacidade. É falta de critério.",
        ],
      },
      {
        heading: "🎯 ORIENTAÇÃO DO CICLO",
        body: [
          "Prioridade absoluta: escolher menos, executar melhor e proteger o Norte.",
          "Negócios crescem mais quando fazem menos coisas certas — não mais coisas ao mesmo tempo.",
        ],
      },
    ],
  } satisfies OrientationTemplate,
} as const;

