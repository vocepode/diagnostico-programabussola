export type OrientationId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type OrientationRenderVars = {
  data: string;
  empresa: string;
  mentor: string;
  trimestre: string;
  cardeal?: string;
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
    .replaceAll("{{trimestre}}", vars.trimestre)
    .replaceAll("{{cardeal}}", vars.cardeal ?? "");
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
    title: "ORIENTAÇÃO 1 — NORTE INSUFICIENTE",
    sections: [
      {
        heading: "📍 O que essa orientação significa",
        body: [
          "Quando a direção não está clara, qualquer movimento parece progresso.",
          "O negócio está em movimento, mas sem um Norte claramente assumido. Existem ações, iniciativas, ideias e até resultados pontuais — porém falta uma direção estratégica inequívoca que organize decisões, comunicação, vendas e gestão.",
          "Quando o Norte é frágil, o crescimento deixa de ser construção e passa a ser acúmulo de tentativas.",
        ],
      },
      {
        heading: "🔎 Sinais clássicos desse cenário",
        body: [
          "Decisões estratégicas mudam com frequência.",
          "O posicionamento parece “funcionar”, mas não é defendido com convicção.",
          "A empresa aceita oportunidades que não conversam entre si.",
          "Marketing, vendas e gestão puxam para lados diferentes.",
          "O time executa, mas não sabe exatamente para onde está indo.",
        ],
      },
      {
        heading: "⚠️ O risco invisível",
        body: [
          "Sem Norte claro, o negócio cresce com esforço desproporcional, gera ruído na comunicação, cria ofertas desalinhadas, vive apagando incêndios estratégicos e entra em ciclos de dúvida, ansiedade e retrabalho.",
          "Não é falta de capacidade. É falta de direção assumida.",
        ],
      },
      {
        heading: "🎯 O que precisa acontecer agora",
        body: [
          "Antes de otimizar qualquer outra área, este negócio precisa: assumir para onde vai e por quê; definir com clareza quem serve e quem não serve; defender um posicionamento real (não apenas bonito); estabelecer critérios objetivos de decisão; e eleger uma prioridade estratégica central para o ciclo.",
        ],
      },
      {
        heading: "🧭 Como o Programa Bússola atua aqui",
        body: [
          "O foco inicial é reconstruir o Norte estratégico, através da Carta de Navegação: diagnóstico profundo da jornada do negócio (Marco Zero), definição clara de mercado/nicho/segmento, consolidação do posicionamento e proposta de valor, organização da audiência e do portfólio, estabelecimento da decisão estratégica do ciclo e criação de critérios claros do que entra e do que fica fora.",
        ],
      },
      {
        heading: "👉 Diretriz estratégica",
        body: ["Sem Norte claro, não se acelera. Primeiro se orienta. Depois se move."],
      },
    ],
    cycleRule: "🔒 REGRA DO CICLO: sem Norte claro, não se acelera.",
  } satisfies OrientationTemplate,

  o2_weakest_cardinal: {
    id: 2,
    title: "ORIENTAÇÃO 2 — CARDEAL MAIS FRACO: {{cardeal}}",
    sections: [
      {
        heading: "🎯 Diagnóstico central",
        body: [
          "O cardeal mais fraco do seu diagnóstico hoje é: {{cardeal}}.",
          "Existe um ponto estrutural do negócio que está fragilizado e hoje limita o crescimento como um todo.",
          "Mesmo que outras áreas estejam performando bem, este cardeal específico está operando abaixo do nível mínimo saudável e exige atenção prioritária.",
          "No método COMPASS, crescimento sustentável não acontece de forma isolada. Um único sistema fraco gera sobrecarga nos demais e cria uma falsa sensação de avanço, quando na prática o negócio está compensando falhas estruturais com esforço excessivo.",
        ],
      },
      {
        heading: "🔎 O que este diagnóstico revela",
        body: [
          "O cardeal com menor pontuação não é apenas um ponto de melhoria. Ele é o principal fator de risco atual do negócio.",
          "Isso indica que decisões importantes estão sendo tomadas sem sustentação adequada; energia está sendo gasta para compensar falhas estruturais; o crescimento atual depende mais de esforço humano do que de sistema; e existe risco de estagnação ou regressão se esse ponto não for tratado.",
        ],
      },
      {
        heading: "🧩 Como isso costuma aparecer na prática",
        body: [
          "Bons resultados pontuais, mas dificuldade de repetir performance.",
          "Sensação constante de estar “correndo atrás”.",
          "Problemas recorrentes sempre no mesmo lugar.",
          "Crescimento que exige cada vez mais esforço para manter o mesmo nível.",
        ],
      },
      {
        heading: "🎯 Direção estratégica recomendada",
        body: [
          "Antes de buscar expansão, escala ou novas iniciativas, o foco deve ser corrigir e fortalecer o cardeal mais fraco.",
          "Isso não significa parar o negócio. Significa redirecionar atenção estratégica, reorganizar prioridades do ciclo e construir base sólida antes de acelerar.",
          "No Programa Bússola, este cardeal se torna o primeiro eixo de trabalho, pois fortalecer o ponto mais frágil aumenta automaticamente a eficiência dos demais.",
        ],
      },
      {
        heading: "🔑 Princípio-chave do método",
        body: [
          "Um negócio cresce na velocidade do seu sistema mais fraco, não do mais forte.",
          "Enquanto esse ponto não for tratado, qualquer avanço em outras áreas tende a gerar desgaste, ruído ou retrabalho.",
        ],
      },
    ],
    cycleRule: "🔒 REGRA DO CICLO: fortalecer o mais fraco antes de acelerar.",
  } satisfies OrientationTemplate,

  o3_misalignment: {
    id: 3,
    title: "ORIENTAÇÃO 3 — ORGANIZAR PARA SUSTENTAR (SEM HEROÍSMO)",
    sections: [
      {
        heading: "📍 O que este diagnóstico revela",
        body: [
          "Você já sabe para onde ir. Agora precisa parar de se desgastar para chegar.",
          "Seu negócio não está perdido. Ele também não está no começo. Existe direção, existe produto, existe mercado. Mas existe um padrão claro de esforço excessivo para gerar resultado.",
          "As decisões até fazem sentido, porém dependem demais de você, exigem explicação constante e não se sustentam sozinhas ao longo do tempo.",
          "O crescimento acontece, mas cobra caro: mais horas, mais energia, mais desgaste emocional.",
          "Isso não é falta de estratégia. É falta de sistema funcionando sem você no centro de tudo.",
        ],
      },
      {
        heading: "⚠️ O risco de continuar assim",
        body: [
          "Se nada mudar, o negócio tende a crescer em volume, mas não em leveza. Cada novo projeto exige mais envolvimento direto; o time executa, mas não decide; e qualquer pausa sua vira gargalo.",
          "Negócios nesse estágio não quebram rápido. Eles cansam antes.",
        ],
      },
      {
        heading: "🎯 O que precisa acontecer agora",
        body: [
          "O próximo passo não é criar mais ideias, nem abrir novas frentes. É transformar o que já funciona em sistema replicável.",
          "Isso passa por três movimentos: tirar decisões da cabeça e colocá-las em processo; reduzir improviso na comunicação e nas vendas; estruturar governo, rotina e critérios que protejam o negócio de você mesmo.",
          "Aqui, crescer não é acelerar. É organizar para sustentar.",
        ],
      },
      {
        heading: "🧭 Como o Programa Bússola atua neste cenário",
        body: [
          "Diagnóstico fino dos gargalos invisíveis; estruturação real de processos; clareza de papéis, decisões e rituais; e uso inteligente de automação e IA para aliviar carga operacional.",
          "O foco não é fazer mais. É fazer o negócio funcionar melhor sem exigir heroísmo.",
        ],
      },
      {
        heading: "✅ Em resumo",
        body: [
          "Você não precisa provar que é capaz. Isso já está claro.",
          "Agora, precisa garantir que o negócio cresça sem te consumir, funcione sem explicação constante e avance com mais constância do que esforço.",
          "A bússola aqui não muda o destino. Ela ajusta o modo de caminhar.",
        ],
      },
    ],
  } satisfies OrientationTemplate,

  o4_execution_without_governance: {
    id: 4,
    title: "ORIENTAÇÃO 4 — ESCALA SEM SUSTENTAÇÃO",
    sections: [
      {
        heading: "📍 O que este resultado está dizendo sobre o negócio",
        body: [
          "Seu diagnóstico indica que o negócio já está crescendo ou tentando crescer, mas a base que sustenta esse crescimento ainda não está pronta.",
          "Existe tração. Existe demanda. Existe ambição de escala. O problema não é querer crescer. É crescer antes de sustentar.",
          "Hoje, o crescimento acontece puxando mais do mesmo, e não porque o sistema aguenta.",
        ],
      },
      {
        heading: "⚠️ O risco real se nada mudar",
        body: [
          "Escalar sem sustentação cobra um preço alto — mesmo quando o faturamento sobe: o time começa a quebrar antes do caixa crescer; processos não acompanham o volume; decisões ficam concentradas; gargalos aparecem tarde demais; e o dono vira o “sistema operacional” do negócio.",
          "Negócios não quebram só por falta de venda. Quebram por crescer mais rápido do que conseguem sustentar.",
        ],
      },
      {
        heading: "🔎 O que normalmente está acontecendo aqui",
        body: [
          "Crescimento baseado em esforço e não em estrutura; aumento de volume sem revisão de processos; ausência de rituais claros de gestão; decisões no calor da operação; pouca clareza de responsabilidades; e tecnologia/IA usadas de forma pontual, não estrutural.",
          "O negócio até avança — mas cada passo custa mais energia do que deveria.",
        ],
      },
      {
        heading: "🎯 O que precisa ser feito agora (prioridade estratégica)",
        body: [
          "A prioridade não é acelerar. É organizar para aguentar.",
          "Fortalecer a base: processos claros, responsabilidades definidas e decisões menos dependentes de pessoas específicas.",
          "Criar governo: rituais de gestão, leitura recorrente do negócio e critérios claros para decisão.",
          "Preparar a operação para escalar: automações inteligentes, uso estratégico de IA e redução de gargalos invisíveis.",
          "Escala saudável não é correr mais rápido. É não quebrar quando acelera.",
        ],
      },
      {
        heading: "🧭 Como o Programa Bússola atua nesse ponto",
        body: [
          "Tratado principalmente no SUL — Governo & Sustentação, com estruturação de rituais de gestão, definição clara de papéis e responsabilidades, leitura de gargalos e dependências e introdução de IA/automações como infraestrutura.",
          "O objetivo não é travar o crescimento. É permitir que ele aconteça sem colapsar o negócio.",
        ],
      },
      {
        heading: "🔑 Frase-chave desta orientação",
        body: [
          "Crescer sem sustentação não é ambição. É risco.",
          "Escala saudável começa quando o negócio aguenta crescer — antes de querer crescer mais.",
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
    title: "ORIENTAÇÃO 6 — GESTÃO REATIVA (SUL FRÁGIL)",
    sections: [
      {
        heading: "📍 O que esta orientação revela sobre o negócio",
        body: [
          "Seu diagnóstico indica que o negócio funciona, mas não se sustenta sozinho.",
          "As coisas andam porque alguém puxa, resolve, decide e segura a operação no braço. Na maioria das vezes, esse “alguém” é você (ou um sócio/pessoa-chave).",
          "O problema não é falta de dedicação. É excesso de dependência.",
        ],
      },
      {
        heading: "🔎 O padrão invisível que trava a escala",
        body: [
          "Decisões concentradas; ausência de rituais claros; quando algo dá errado, ninguém sabe o que fazer; processos na cabeça de alguém; o time executa, mas não governa.",
          "O negócio cresce, mas o peso cresce junto.",
        ],
      },
      {
        heading: "⚠️ O risco real se nada mudar",
        body: [
          "O gestor nunca descansa; férias viram ansiedade; erros se repetem; decisões viram incêndios; pessoas boas se perdem por falta de clareza.",
          "O negócio até pode crescer, mas cresce às custas da energia das pessoas certas — e isso não é sustentável.",
        ],
      },
      {
        heading: "🎯 O que este diagnóstico está te dizendo, sem rodeios",
        body: [
          "Hoje, o problema não é estratégia, marketing ou venda. É governo.",
          "O negócio precisa de rituais claros (diários/semanais/mensais), responsabilidades bem definidas, processos que não dependam de humor/presença e um modelo de decisão que não concentre tudo em uma pessoa.",
          "Gestão reativa não quebra no dia ruim. Ela quebra no dia em que cresce demais.",
        ],
      },
      {
        heading: "🧭 Como o Programa Bússola atua neste ponto",
        body: [
          "Trabalhado no SUL — Governo & Sustentação: estrutura mínima de rituais de gestão, definição de papéis e responsabilidades, organização da tomada de decisão, redução de dependências e introdução de processos/IA/automações como apoio real.",
          "O objetivo não é burocratizar. É libertar o negócio da dependência constante do gestor.",
        ],
      },
      {
        heading: "🔑 Frase-chave desta orientação",
        body: [
          "Quando tudo depende de você, o negócio não é escalável — é refém.",
          "Fortalecer o Sul é transformar esforço em sustentação.",
        ],
      },
    ],
  } satisfies OrientationTemplate,

  o6_sales_system_fragile: {
    id: 6,
    title: "ORIENTAÇÃO 6 — SISTEMA DE VENDAS FRÁGIL",
    sections: [
      {
        heading: "📍 O que este resultado está dizendo sobre o negócio",
        body: [
          "Hoje, o seu negócio consegue vender, mas não consegue repetir vendas com previsibilidade.",
          "As vendas acontecem mais por esforço individual, insistência, relacionamento direto ou “picos de energia” — do que por um sistema claro e replicável.",
          "Isso não significa falta de valor. Significa que o valor não está protegido por estrutura.",
        ],
      },
      {
        heading: "⚠️ O risco real se nada mudar",
        body: [
          "Cada mês começa do zero; o faturamento oscila; o time (ou você) fica sobrecarregado; decisões viram urgências; crescimento vira ansiedade.",
          "O negócio até cresce — mas cresce cansado, reativo e dependente de pessoas específicas.",
        ],
      },
      {
        heading: "🔎 O que normalmente está acontecendo aqui",
        body: [
          "Não existe um processo comercial claro; atendimento varia; WhatsApp vira improviso; ofertas não estão organizadas; não há leitura consistente de conversão por canal (online e físico).",
          "Resultado: vende, mas não governa a venda.",
        ],
      },
      {
        heading: "🎯 O que precisa ser feito agora (prioridade estratégica)",
        body: [
          "Antes de escalar, lançar ou investir mais: organizar o sistema de vendas (entrada → atendimento → avanço → compra → retorno), definir padrões (script mínimo, critérios de qualificação, clareza de ofertas e preços) e criar previsibilidade (taxas de conversão, ciclos/campanhas, menos dependência de esforço manual).",
          "Aqui, o foco não é vender mais agora. É conseguir vender amanhã sem sofrimento.",
        ],
      },
      {
        heading: "🧭 Como o Programa Bússola atua nesse ponto",
        body: [
          "Tratado no OESTE — Sistema de Vendas: leitura real do processo comercial (online e físico), reorganização de ofertas/esteira, definição de scripts/fluxos/critérios, previsibilidade por ciclo e conexão com marketing e gestão.",
          "O objetivo não é apertar mais. É organizar para sustentar.",
        ],
      },
      {
        heading: "🔑 Frase-chave desta orientação",
        body: [
          "Venda sem sistema cobra juros emocionais.",
          "Organizar o Oeste é o que transforma esforço em previsibilidade.",
        ],
      },
    ],
  } satisfies OrientationTemplate,

  o7_dispersion: {
    id: 7,
    title: "ORIENTAÇÃO 7 — DISPERSÃO ESTRATÉGICA",
    sections: [
      {
        heading: "📍 O que esta orientação revela sobre o negócio",
        body: [
          "Seu diagnóstico mostra alto nível de atividade, mas baixo nível de concentração estratégica.",
          "O negócio não está parado. Ele está em movimento constante. O problema é que esse movimento acontece em muitas direções ao mesmo tempo, sem hierarquia clara de prioridades e sem critérios firmes de decisão.",
          "O resultado é a sensação recorrente: “Estamos fazendo muita coisa… mas avançando menos do que poderíamos.”",
        ],
      },
      {
        heading: "❌ O erro mais comum aqui (sem romantizar)",
        body: [
          "Dispersão não é falta de esforço. É falta de governo.",
          "Quando tudo vira prioridade, nenhuma frente recebe energia suficiente; o time perde referência; o gestor se sobrecarrega; e o negócio confunde urgência com estratégia.",
          "No curto prazo: cansaço. No médio prazo: perda de tração. No longo prazo: estagnação disfarçada de crescimento.",
        ],
      },
      {
        heading: "🎯 O que este diagnóstico está te dizendo, com clareza",
        body: [
          "Você não precisa fazer mais. Você precisa escolher melhor.",
          "Antes de pensar em escalar, lançar ou expandir: frentes precisam ser fechadas; projetos que não sustentam o Norte precisam ser interrompidos; e a energia do negócio precisa ser concentrada em poucas apostas certas.",
          "Crescimento não vem de acumular iniciativas. Vem de direção protegida por decisão.",
        ],
      },
      {
        heading: "🧭 Como o Programa Bússola atua neste ponto",
        body: [
          "Reconstruir critérios claros de escolha, redefinir o que entra e o que não entra no jogo, organizar foco em execução consistente e devolver ao negócio a sensação de avanço real.",
          "A pergunta do ciclo deixa de ser “o que mais podemos fazer?” e passa a ser: “o que precisa ser interrompido agora para o negócio ganhar força de novo?”.",
        ],
      },
    ],
  } satisfies OrientationTemplate,
} as const;

