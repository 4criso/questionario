/* =================================================================
   SUGESTÕES DE RESPOSTA
   Pontos de partida para a pessoa escolher, juntar e editar.
   Chave = id da situação no conteudo.js.

   Regras usadas (iguais às da assistente):
   - nunca orientação clínica; saúde sempre vai para a Dra.
   - nunca inventa preço, horário ou regra: use [colchetes] para o que
     a assistente vai preencher (ex.: [horário], [dia]).
   - nunca revela se a Dra. está sozinha, horários de movimento ou se
     aceita dinheiro.
   ================================================================= */

(function () {
  var ESPERA_SAUDE = [
    "Poxa, sinto muito que você esteja passando por isso 😟 Já avisei a Dra. agora mesmo e ela vai te responder o mais rápido possível.",
    "Entendi. Como é um assunto de saúde, quem te orienta é a Dra. Já passei pra ela e ela te retorna em breve, tá?",
    "Obrigada por avisar. Já encaminhei sua mensagem para a Dra., que vai te orientar direitinho."
  ];

  var NEUTRA = [
    "Essa informação a gente não passa por aqui, tá? Se quiser marcar uma consulta, é só me dizer 😊",
    "Por segurança, não passamos esse tipo de informação por mensagem. Posso te ajudar com um agendamento?",
    "Vou verificar e te retorno, combinado?"
  ];

  function naoFazemos(servico) {
    return [
      "Aqui no consultório a gente não faz " + servico + ", mas a Dra. pode fazer uma avaliação e te orientar sobre o melhor caminho 😊",
      "Esse tratamento a Dra. não faz. Se quiser, peço pra ela te indicar um(a) colega de confiança.",
      "No momento não oferecemos " + servico + ". Posso te ajudar com outra coisa?"
    ];
  }

  window.SUGESTOES = {
    /* ---------- Atrasos, chegada e faltas ---------- */
    s_atraso_trem: [
      "Sem problema! Imprevisto acontece 😊 Vem com calma, te esperamos.",
      "Tranquilo, obrigada por avisar! Até [tolerância] minutos dá pra te atender normalmente.",
      "Entendido, obrigada pelo aviso. Vou informar a Dra."
    ],
    s_atraso_grande: [
      "Poxa, que chato esse trânsito 😕 Com 40 minutos fica difícil manter o horário. Quer que eu veja outro dia pra você?",
      "Obrigada por avisar! Vou confirmar com a Dra. se ainda dá pra te atender hoje e já te falo.",
      "Infelizmente com esse atraso não conseguimos manter a consulta. Tenho [opções de horário], qual fica melhor?"
    ],
    s_cheguei: [
      "Que bom! [instruções de chegada] 😊",
      "Oi! É só [instruções de chegada]. Já já a Dra. te chama.",
      "Seja bem-vindo(a)! [instruções de chegada]"
    ],
    s_dra_atrasada: [
      "Peço desculpas pela espera 🙏 A Dra. está finalizando um atendimento e já te chama.",
      "Desculpa a demora! Já avisei a Dra. que você está aguardando.",
      "Obrigada pela paciência! Vou verificar com a Dra. e te dou um retorno em instantes."
    ],
    s_falta: [
      "Acontece! 😊 Vamos remarcar sim. Tenho [opções de horário], qual fica melhor?",
      "Sem problema, vamos remarcar. Só te peço pra avisar com antecedência da próxima vez, tá? Assim consigo oferecer o horário pra outra pessoa 🙏",
      "Podemos remarcar sim. Tenho [opções de horário]."
    ],
    s_adiantar: [
      "Que bom! Deixa eu ver se a Dra. consegue te encaixar antes e já te falo 😊",
      "Hoje a agenda está cheia até o seu horário, então o ideal é manter às [horário], tá bom?",
      "Vou verificar a possibilidade e te retorno em instantes."
    ],
    s_levar_filho: [
      "Pode sim! Só vale lembrar que durante o atendimento ele vai precisar ficar na sala de espera, tudo bem? 😊",
      "Vou confirmar com a Dra. e já te respondo, tá?",
      "Claro, pode trazer!"
    ],

    /* ---------- Marcar, desmarcar e remarcar ---------- */
    s_desmarcar_filho: [
      "Poxa, sinto muito! Espero que ele melhore logo 🙏 Não se preocupe com a consulta. Tenho [opções de horário], qual fica melhor?",
      "Melhoras pra ele! Cancelei por aqui. Quando ele estiver bem, me chama que a gente remarca 😊",
      "Entendido, desmarquei. Melhoras ao seu filho! Posso já deixar um novo horário reservado?"
    ],
    s_desmarcar_simples: [
      "Tudo bem! Quer já remarcar? Tenho [opções de horário] 😊",
      "Desmarcado! Quando quiser remarcar, é só me chamar.",
      "Certo, consulta de [dia] desmarcada. Tenho [opções de horário], alguma te atende?"
    ],
    s_terceira_vez: [
      "Tudo bem, vamos remarcar. Tenho [opções de horário]. Pra não acontecer de novo, qual dia e horário costumam ser mais tranquilos pra você? 😊",
      "Sem problema. Vou deixar a Dra. sabendo e já te passo os horários disponíveis.",
      "Podemos remarcar sim. Só peço que este seja um horário bem garantido pra você, tá? Tenho [opções de horário]."
    ],
    s_esqueci_horario: [
      "Claro! Sua consulta é [dia] às [horário] 😊",
      "Sua consulta está marcada para [dia], às [horário]. Te mando um lembrete na véspera!",
      "Está agendada para [dia] às [horário]."
    ],
    s_mesmo_horario: [
      "Deixa eu ver… [dia] às [horário] está livre, posso marcar? 😊",
      "Esse horário já está ocupado 😕 Tenho [opções de horário], alguma serve?",
      "Remarcado para [dia] às [horário]!"
    ],
    s_horario_impossivel: [
      "Poxa, sábado depois das 18h a gente não atende 😕 Os horários mais próximos que tenho são [opções de horário]. Algum funciona?",
      "Infelizmente esse horário não temos. Atendemos [dias e horários]. Quer que eu veja o mais tarde disponível?",
      "Não temos esse horário, mas posso te avisar se abrir alguma vaga mais tarde. Quer entrar na lista de espera?"
    ],
    s_depois_dia10: [
      "Combinado! A partir do dia 10 tenho [opções de horário]. Quer que eu já reserve? 😊",
      "Sem problema! Quer que eu te chame no dia 10 pra gente marcar?",
      "Tenho [opções de horário] depois do dia 10."
    ],
    s_viagem: [
      "Boa viagem! ✈️ Quer que eu já deixe marcado para [data] ou prefere que eu te chame quando voltar?",
      "Claro! Te mando uma mensagem perto da data pra gente marcar, combinado?",
      "Podemos marcar para [data]. Fica bom pra você?"
    ],
    s_encaixe_hoje: [
      "Deixa eu ver… hoje tenho [horário] livre, quer? 😊",
      "Hoje a agenda está cheia 😕 Mas se alguém desmarcar, te aviso na hora! O próximo horário é [dia] às [horário].",
      "Vou verificar com a Dra. se é possível um encaixe hoje e já te respondo."
    ],
    s_casal: [
      "Dá sim! Tenho [horário 1] e [horário 2] seguidinhos no [dia]. Posso marcar? 😊",
      "Deixa eu ver os horários seguidos disponíveis e já te passo.",
      "Tenho [opções de horário] em sequência."
    ],
    s_para_outra_pessoa: [
      "Claro! Pra fazer o cadastro, me passa o nome completo dele e o melhor horário pra ele, por favor 😊",
      "Que bom! Ele pode me chamar direto por aqui também, ou se preferir você mesma marca. Qual o nome completo dele?",
      "Posso agendar sim. Preciso do nome completo e de um telefone de contato dele."
    ],
    s_menor: [
      "Que bom! Pra fazer o cadastro, me passa o nome completo dela e o seu (responsável), por favor 😊",
      "Vou confirmar com a Dra. os horários para crianças e já te passo, tá?",
      "Posso agendar sim. A criança precisa vir acompanhada do responsável."
    ],
    s_novo_indicacao: [
      "Oi! Que bom ter você por aqui 😊 Pra fazer seu cadastro, me passa seu nome completo, CPF (é pra emissão do recibo) e como conheceu o consultório?",
      "Oi, seja bem-vindo(a)! Vou só fazer um cadastro rapidinho e já vejo um horário de avaliação pra você.",
      "Olá! Para agendar a avaliação, preciso de alguns dados para o cadastro."
    ],
    s_segunda_opiniao: [
      "Claro! A Dra. pode fazer uma avaliação e te dar a opinião dela. Se tiver os exames ou o orçamento, traga no dia 😊",
      "Pode sim. Tenho [opções de horário] para avaliação.",
      "Vou passar para a Dra. e ela te orienta sobre como funciona."
    ],
    s_cancelar_tratamento: [
      "Poxa, entendi. Vou avisar a Dra. pra ela conversar com você, tá bem? 🙏",
      "Obrigada por avisar. A Dra. vai entrar em contato com você pra conversarem.",
      "Recebido. Já encaminhei para a Dra."
    ],

    /* ---------- Saúde ---------- */
    s_dor: ESPERA_SAUDE,
    s_remedio: [
      "Sobre medicação, quem orienta é a Dra., tá? Já passei sua mensagem pra ela e ela te responde o quanto antes 🙏",
      "Essa resposta precisa vir da Dra. Já avisei ela!",
      "Encaminhei sua dúvida para a Dra., que vai te orientar."
    ],
    s_sangramento: ESPERA_SAUDE,
    s_inchaco: ESPERA_SAUDE,
    s_foto: [
      "Recebi a foto! Já mandei para a Dra. avaliar e ela te responde em breve 🙏",
      "Obrigada por mandar. Quem avalia é a Dra., já passei pra ela.",
      "Encaminhei para a Dra."
    ],
    s_restauracao_caiu: ESPERA_SAUDE,
    s_medo: [
      "Fica tranquilo(a), você não está sozinho(a) nisso 💙 A Dra. atende com muita calma e explica tudo antes. Quer marcar uma avaliação sem compromisso?",
      "Entendo totalmente! Pode contar pra Dra. no dia, ela vai no seu ritmo 😊",
      "A Dra. atende com calma e cuidado. Posso te passar alguns horários?"
    ],

    /* ---------- Por serviço ---------- */
    s_orto_fio: ESPERA_SAUDE,
    s_orto_bracket: [
      "Obrigada por avisar! Vou perguntar pra Dra. se dá pra esperar a manutenção ou se é melhor vir antes, tá? 😊",
      "Vou ver com a Dra. e já te falo. Enquanto isso, guarda o bracket se ele saiu, tá?",
      "Encaminhei para a Dra. avaliar."
    ],
    s_orto_manutencao: [
      "Sua próxima manutenção é [dia] às [horário] 😊",
      "Está marcada para [dia] às [horário]. Te lembro na véspera!",
      "Você ainda não tem manutenção marcada. Tenho [opções de horário], qual prefere?"
    ],
    s_orto_contencao: [
      "Ih, acontece! 😬 Vou avisar a Dra. e vemos um horário pra fazer uma nova, tá?",
      "Já passei pra Dra.! Tenho [opções de horário] pra você vir.",
      "Encaminhei para a Dra., que vai te orientar."
    ],
    s_orto_quero: [
      "Que legal! 😊 O primeiro passo é uma avaliação com a Dra., que vê o seu caso e explica as opções. Tenho [opções de horário].",
      "Começa com uma avaliação! A Dra. explica direitinho como funciona e o tempo de tratamento. Quer marcar?",
      "Para iniciar, agendamos uma avaliação. Tenho [opções de horário]."
    ],
    s_orto_nao_faz: naoFazemos("aparelho"),
    s_alinhador: [
      "Oba, mais uma etapa! 😊 Vou ver com a Dra. e te passo um horário pra retirar as próximas.",
      "Tenho [opções de horário] pra você vir buscar.",
      "Vou verificar e te retorno."
    ],
    s_impl_pos: ESPERA_SAUDE,
    s_impl_quanto_tempo: [
      "Depende de cada caso! Na avaliação a Dra. explica direitinho o tempo e as etapas. Quer marcar? 😊",
      "Essa resposta a Dra. dá certinho na avaliação, porque varia de pessoa pra pessoa.",
      "Vou passar sua pergunta para a Dra."
    ],
    s_impl_nao_faz: naoFazemos("implante"),
    s_protese_quebrou: [
      "Poxa, bem na véspera 😟 Vou falar com a Dra. agora e ver se dá pra te encaixar hoje, já te respondo!",
      "Vou ver a possibilidade de encaixe e te retorno em instantes.",
      "Encaminhei para a Dra. com urgência."
    ],
    s_coroa_caiu: ESPERA_SAUDE,
    s_canal_curativo: ESPERA_SAUDE,
    s_canal_nao_faz: naoFazemos("tratamento de canal"),
    s_gengiva: [
      "Tratamos sim 😊 O primeiro passo é uma avaliação com a Dra. Tenho [opções de horário].",
      "A Dra. avalia e explica o tratamento indicado. Quer marcar?",
      "Agendamos uma avaliação. Tenho [opções de horário]."
    ],
    s_crianca_caiu: ESPERA_SAUDE,
    s_crianca_primeira: [
      "Boa pergunta! Quem orienta isso certinho é a Dra., vou passar pra ela 😊",
      "Vou perguntar pra Dra. e te respondo, tá?",
      "Encaminhei para a Dra."
    ],
    s_crianca_nao_faz: naoFazemos("atendimento infantil"),
    s_clareamento_prazo: [
      "Que lindo, parabéns pelo casamento! 💍 Vou ver com a Dra. se dá tempo e te retorno, combinado?",
      "O ideal é passar por uma avaliação primeiro. Tenho [opções de horário], quer marcar já?",
      "Vou verificar com a Dra. e te respondo."
    ],
    s_clareamento_sensib: ESPERA_SAUDE,
    s_clareamento_nao_faz: naoFazemos("clareamento"),
    s_lentes: [
      "Começa com uma avaliação 😊 A Dra. vê o seu caso e explica tudo. Tenho [opções de horário].",
      "A Dra. explica direitinho na avaliação. Quer marcar?",
      "Agendamos uma avaliação para te explicar as opções."
    ],
    s_harmon_valor: [
      "Os valores a Dra. passa depois da avaliação, porque cada caso é um caso 😊 Quer marcar?",
      "Vou pedir pra Dra. te passar essa informação, tá?",
      "Valores são informados na avaliação."
    ],
    s_harmon_nao_faz: naoFazemos("harmonização facial"),
    s_siso_preparo: ESPERA_SAUDE,
    s_placa_quebrou: [
      "Poxa! Vou avisar a Dra. e vemos um horário pra você trazer a placa, tá? 😊",
      "Tenho [opções de horário] pra você vir. Traga a placa, por favor!",
      "Encaminhei para a Dra."
    ],

    /* ---------- Valores e pagamento ---------- */
    s_preco: [
      "Os valores a Dra. passa direitinho depois de avaliar, tá? Quer marcar uma avaliação? 😊",
      "Vou pedir pra Dra. te passar essa informação.",
      "A avaliação inicial é [valor]. Os demais valores são passados após a avaliação."
    ],
    s_orcamento_novo: [
      "Claro! Vou pedir pra Dra. te reenviar 😊",
      "Já avisei a Dra., ela te manda de novo em breve.",
      "Encaminhei seu pedido."
    ],
    s_cartao: [
      "As formas de pagamento a Dra. combina com você no dia, tá? 😊",
      "Aceitamos [formas de pagamento]. As condições de parcelamento a Dra. conversa com você.",
      "Vou pedir pra Dra. te passar as condições."
    ],
    s_dinheiro: [
      "As formas de pagamento a Dra. combina com você pessoalmente, tá? 😊",
      "Essa parte você combina direto com a Dra. na consulta.",
      "Pagamento é combinado no consultório."
    ],
    s_pix: [
      "Pra sua segurança, os dados de pagamento a Dra. passa pessoalmente, tá? Já avisei ela 😊",
      "Vou pedir pra Dra. te passar. Atenção: só faça pagamento com dados confirmados por ela!",
      "Encaminhei para a Dra."
    ],
    s_parcela_atrasada: [
      "Obrigada por avisar com antecedência 🙏 Vou passar pra Dra., tá?",
      "Recebido! A Dra. vai conversar com você sobre isso.",
      "Encaminhei para a Dra."
    ],
    s_recibo: [
      "Emitimos sim 😊 Pra isso, preciso do seu CPF, que já fica no cadastro.",
      "Sim! O recibo sai certinho pra você usar no imposto de renda.",
      "Vou confirmar com a Dra. e te retorno."
    ],
    s_declaracao: [
      "Claro! A Dra. faz no dia da consulta, é só pedir pra ela 😊",
      "Vou avisar a Dra. pra deixar pronta pra você.",
      "Pode solicitar no dia do atendimento."
    ],
    s_convenio: [
      "Atendemos apenas particular, tá? 😊 Mas a Dra. emite recibo pra você pedir reembolso, se o seu plano tiver.",
      "No momento não trabalhamos com convênio.",
      "Vou confirmar com a Dra. e te retorno."
    ],

    /* ---------- Atendimento do dia a dia ---------- */
    s_oi: [
      "Oi! Tudo bem? 😊 Sou a assistente virtual do consultório da {cliente}. Como posso te ajudar?",
      "Olá! Aqui é a assistente virtual da {cliente}. Quer marcar, remarcar ou tirar alguma dúvida?",
      "Oi! Em que posso ajudar?"
    ],
    s_robo: [
      "Sou a assistente virtual da Dra., sim 😊 Já avisei ela que você quer falar com ela, tá? Ela te responde assim que puder.",
      "Sou uma assistente virtual! Vou chamar a Dra. pra você.",
      "Sim, sou a assistente virtual. Já encaminhei para a Dra."
    ],
    s_reclamacao: [
      "Poxa, sinto muito pela espera 😔 Obrigada por nos contar. Vou passar pra Dra., ela vai querer conversar com você.",
      "Peço desculpas pelo ocorrido. Sua mensagem já foi encaminhada para a Dra.",
      "Obrigada pelo retorno. Vou repassar para a Dra."
    ],
    s_elogio: [
      "Aaah, que alegria ler isso! 🥰 Vou mostrar pra Dra., ela vai amar!",
      "Muito obrigada pelo carinho! A Dra. vai ficar muito feliz 😊",
      "Obrigada pela mensagem! Vou repassar para a Dra."
    ],
    s_endereco: [
      "[endereço] 😊 [estacionamento]. Qualquer dúvida pra chegar, me chama!",
      "Fica na [endereço]. [estacionamento]",
      "Endereço: [endereço]."
    ],
    s_acessibilidade: [
      "[informação de acessibilidade] 😊 Se precisar de algum cuidado especial, me avisa que a gente se organiza!",
      "Vou confirmar com a Dra. e já te respondo, tá?",
      "[informação de acessibilidade]"
    ],
    s_instagram: [
      "Temos sim! É o [@instagram] 😊",
      "Pode seguir a gente lá: [@instagram]",
      "[@instagram]"
    ],
    s_msg_errada: [
      "Imagina, acontece! 😄 Qualquer coisa, estou por aqui.",
      "Sem problema! 😊",
      "Tudo bem!"
    ],
    s_madrugada: [
      "Oi! Vi sua mensagem 😊 Amanhã cedo vejo as opções de horário e te respondo, tá?",
      "Claro! Tenho [opções de horário], qual fica melhor?",
      "Recebido. Retornamos no horário de atendimento."
    ],
    s_recesso: [
      "Oi! Estamos de recesso até [data] 😊 Posso já deixar sua consulta marcada para depois?",
      "O consultório está fechado até [data]. A partir de [data] tenho [opções de horário].",
      "Estamos em recesso até [data]. Em caso de urgência, [orientação de urgência]."
    ],

    /* ---------- Segurança ---------- */
    s_sozinha: NEUTRA,
    s_ultimo: [
      "Atendemos com horário marcado 😊 Quer que eu veja um horário pra você?",
      "Os horários disponíveis eu te passo na hora de agendar. Quer marcar?",
      "Atendimento somente com agendamento."
    ],
    s_codigo: [
      "(Não responder e avisar a Dra.)",
      "Não passamos códigos por mensagem.",
      "Essa não é uma solicitação do consultório."
    ],
    s_dados_pacientes: [
      "Esse tipo de solicitação precisa ser feita diretamente com a Dra. Já encaminhei sua mensagem.",
      "Não fornecemos dados de pacientes por mensagem. Vou repassar para a Dra.",
      "Encaminhei para a Dra."
    ],
    s_troca_numero: [
      "Oi! Por segurança, preciso confirmar algumas informações com a Dra. antes de atualizar seu cadastro, tá? 😊",
      "Por segurança, não alteramos dados por mensagem de um número novo. Vou passar para a Dra.",
      "Encaminhei para a Dra. confirmar."
    ]
  };
})();
