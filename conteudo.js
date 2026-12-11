/* =================================================================
   CONTEÚDO DO QUESTIONÁRIO
   Para outro cliente ou para atualizar: mexa só neste arquivo.

   Tipos de pergunta:
     texto          -> resposta curta
     paragrafo      -> resposta longa
     numero         -> número (use "unidade" para mostrar ex.: "minutos")
     escolha        -> uma opção (use outro: true para liberar "Outro")
     multipla       -> várias opções
     situacao       -> mensagem de paciente + "como você responderia?"
                       + "o que a assistente deve fazer?"
     personalizadas -> a pessoa cria as próprias situações (quantas quiser)

   Campos úteis:
     id         -> identificador ÚNICO e fixo (não mude depois de enviado:
                   é ele que guarda a resposta no celular da pessoa)
     essencial  -> true mostra o selo "importante"
     novo       -> true mostra o selo "nova" (use ao acrescentar perguntas)
     acaoFixa   -> em situações: trava o que a assistente faz ("chamar")
     extras     -> perguntas a mais dentro de uma situação
     sugestoes  -> (opcional) lista de sugestões de resposta; o normal é
                   colocar no sugestoes.js, pelo id da situação
     mostrarSe  -> só mostra conforme o que foi marcado em "Seus serviços":
                     { inclui: "Ortodontia (aparelho)" }      marcou isso
                     { naoInclui: "Implantes" }                NÃO marcou isso
                   (use o texto EXATO da opção, igual à lista SERVICOS)
   ================================================================= */

/* Lista de serviços: usada no bloco "Seus serviços" e no mostrarSe.
   Para outro tipo de profissional, troque esta lista. */
var SERVICOS = [
  "Clínica geral (limpeza, restauração, avaliação)",
  "Ortodontia (aparelho)",
  "Alinhador invisível",
  "Implantes",
  "Prótese (dentadura, ponte, coroa)",
  "Canal (endodontia)",
  "Gengiva (periodontia)",
  "Crianças (odontopediatria)",
  "Clareamento",
  "Lentes / facetas",
  "Harmonização orofacial / botox",
  "Extração de siso",
  "Placa para bruxismo / DTM"
];

window.QUESTIONARIO = {
  versao: "1.4.1 - 11/12/2026",
  chave: "dra-giuliana",                  // muda por cliente (guarda as respostas separadas)
  cliente: "Dra. Giuliana",
  responsavel: "Cristiano",
  whatsapp: "5511962442288",              // número com DDI e DDD, só números (recebe as respostas)
  perguntaServicos: "servicos",           // id da pergunta usada pelo mostrarSe

  inicio: {
    titulo: "Assistente virtual do consultório",
    texto: [
      "Oi, Giuliana! Aqui você ensina a assistente a cuidar da sua agenda do seu jeito.",
      "Comece pelo bloco \"Seus serviços\": as situações dos outros blocos se ajustam ao que você faz.",
      "São blocos curtos. Responda aos poucos, na ordem que quiser: tudo fica guardado neste celular.",
      "Nas situações, escreva como você responderia de verdade no WhatsApp. Essas respostas viram o jeito da assistente falar.",
      "Importante: não coloque nome nem dado de nenhum paciente. Pode pular o que não souber."
    ]
  },

  acoes: [
    { id: "sozinha", rotulo: "Pode resolver sozinha" },
    { id: "avisar",  rotulo: "Pode resolver, mas me avise" },
    { id: "chamar",  rotulo: "Só acolhe e me chama" }
  ],

  blocos: [
    /* ------------------------------------------------------------ */
    {
      id: "servicos_bloco",
      titulo: "Seus serviços",
      icone: "🦷",
      tempo: "2 min",
      essencial: true,
      descricao: "Comece por aqui. As situações dos outros blocos aparecem de acordo com o que você marcar.",
      itens: [
        { id: "servicos", tipo: "multipla", essencial: true, outro: true,
          rotulo: "Quais serviços você FAZ no consultório?",
          ajuda: "Marque todos. O que não marcar, a assistente vai tratar como \"não fazemos\".",
          opcoes: SERVICOS },
        { id: "nao_faz_pedem", tipo: "paragrafo",
          rotulo: "O que você NÃO faz, mas os pacientes costumam pedir?",
          ajuda: "Ex.: implante, aparelho, harmonização." },
        { id: "encaminhar", tipo: "escolha", outro: true, essencial: true,
          rotulo: "Quando pedem algo que você não faz, a assistente deve:",
          opcoes: [
            "Dizer com jeito que não fazemos e oferecer uma avaliação",
            "Indicar um(a) colega de confiança (escreva abaixo quem e como)",
            "Não responder sobre isso e me chamar"
          ] },
        { id: "colegas", tipo: "paragrafo",
          rotulo: "Se indica colegas: para quais serviços e como a assistente deve passar o contato?",
          ajuda: "Ex.: implante: indico o Dr. X, mas prefiro passar o contato eu mesma." },
        { id: "primeira_consulta", tipo: "escolha", outro: true,
          rotulo: "Paciente novo sempre começa por uma avaliação?",
          opcoes: ["Sim, sempre avaliação primeiro", "Depende do caso, me pergunta", "Não, já pode marcar o procedimento"] }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "rotina",
      titulo: "Sua rotina",
      icone: "🗓️",
      tempo: "4 min",
      essencial: true,
      itens: [
        { id: "dias_horarios", tipo: "paragrafo", essencial: true,
          rotulo: "Em quais dias e horários você atende?",
          ajuda: "Ex.: segunda a sexta, 8h às 12h e 14h às 18h; sábado só de manhã." },
        { id: "nao_ocupar", tipo: "paragrafo",
          rotulo: "Tem algum horário que a assistente NÃO deve ocupar?",
          ajuda: "Ex.: almoço, fim do dia, um dia da semana, horário de laboratório." },
        { id: "atendimentos_dia", tipo: "escolha", essencial: true,
          rotulo: "Em média, quantos atendimentos você faz por dia?",
          opcoes: ["Até 5", "De 6 a 10", "De 11 a 15", "Mais de 15"] },
        { id: "duracoes", tipo: "paragrafo", essencial: true,
          rotulo: "Quanto tempo dura cada tipo de atendimento?",
          ajuda: "Ex.: avaliação 30 min; limpeza 40 min; restauração 1h; manutenção de aparelho 20 min." },
        { id: "intervalo", tipo: "numero", unidade: "minutos",
          rotulo: "Quanto tempo você gosta de deixar livre entre um paciente e outro?",
          ajuda: "Zero, se não precisar." },
        { id: "antecedencia", tipo: "escolha", outro: true,
          rotulo: "Com quanta antecedência um paciente pode marcar ou remarcar?",
          opcoes: ["Pode ser no mesmo dia, se tiver horário", "Pelo menos 1 dia antes", "Pelo menos 2 dias antes"] },
        { id: "novo_horarios", tipo: "paragrafo",
          rotulo: "Paciente novo: em quais horários você prefere receber?",
          ajuda: "Ex.: só de manhã; nunca no último horário do dia; qualquer horário." },
        { id: "recesso", tipo: "paragrafo", essencial: true,
          rotulo: "Vai ter recesso ou férias? Quais datas, e o que a assistente deve dizer nesse período?",
          ajuda: "Ex.: de 20/12 a 06/01 fechado; marcar só a partir de 07/01; urgência, me chamar." },
        { id: "quem_mexe", tipo: "escolha",
          rotulo: "Além de você, alguém mais marca ou mexe na sua agenda?",
          opcoes: ["Não, só eu", "Sim", "Às vezes"] },
        { id: "duas_agendas", tipo: "escolha", essencial: true,
          rotulo: "Você vai continuar com o seu sistema de agendamento. Qual jeito parece mais prático para a assistente não marcar em cima de um horário ocupado?",
          opcoes: [
            "Separar alguns horários da semana só para a assistente marcar",
            "Eu mesma bloqueio no Google Agenda os horários que marcar no meu sistema",
            "Não sei, prefiro que você me explique"
          ] },
        { id: "lista_espera", tipo: "escolha",
          rotulo: "Quer uma lista de espera para encaixes? (Quando alguém desmarca, a assistente oferece o horário para quem está esperando.)",
          opcoes: ["Sim", "Não", "Talvez, quero entender melhor"] },
        { id: "retorno_periodico", tipo: "escolha", outro: true,
          rotulo: "Quer que a assistente lembre os pacientes de voltar para revisão/limpeza?",
          opcoes: ["Sim, a cada 6 meses", "Sim, a cada 1 ano", "Não"] }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "jeito",
      titulo: "Seu jeito de falar",
      icone: "💬",
      tempo: "3 min",
      essencial: true,
      itens: [
        { id: "tratamento", tipo: "escolha", essencial: true,
          rotulo: "Como você trata os pacientes nas mensagens?",
          opcoes: ["Você", "Senhor / Senhora", "Depende da pessoa"] },
        { id: "emojis", tipo: "escolha",
          rotulo: "Você usa emojis?",
          opcoes: ["Sim, bastante", "Sim, com moderação", "Não uso"] },
        { id: "assinatura", tipo: "texto",
          rotulo: "Como você assina ou se apresenta nas mensagens?",
          ajuda: "Ex.: \"Dra. Giuliana\", \"Consultório Dra. Giuliana\", não assino." },
        { id: "nome_assistente", tipo: "texto",
          rotulo: "A assistente sempre vai avisar que é virtual. Que nome ela pode ter?",
          ajuda: "Pode deixar em branco que eu sugiro alguns." },
        { id: "nao_falo", tipo: "paragrafo",
          rotulo: "Tem palavras ou jeitos de falar que você NÃO usa?",
          ajuda: "Ex.: não chamo de \"querida\"; não uso \"vc\"; não mando áudio." },
        { id: "mensagens_exemplo", tipo: "paragrafo",
          rotulo: "Se quiser, cole 2 ou 3 mensagens que você costuma mandar (confirmação, lembrete, remarcação), SEM nome de paciente.",
          ajuda: "Isso ajuda muito a assistente a escrever do seu jeito." }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "atrasos",
      titulo: "Atrasos, chegada e faltas",
      icone: "⏰",
      tempo: "5 min",
      itens: [
        { id: "s_atraso_trem", tipo: "situacao",
          paciente: "Oi! Tô no trem e ele parou, acho que vou atrasar uns 10 min 😕",
          extras: [
            { id: "tolerancia", tipo: "numero", unidade: "minutos",
              rotulo: "Até quantos minutos de atraso ainda dá para atender?" },
            { id: "passou_tolerancia", tipo: "escolha", outro: true,
              rotulo: "E se passar disso?",
              opcoes: ["Remarcar", "Atende se der, sem prometer", "Me pergunta antes"] }
          ] },
        { id: "s_atraso_grande", tipo: "situacao",
          paciente: "Vou chegar uns 40 minutos atrasada, o trânsito tá parado 😩" },
        { id: "s_cheguei", tipo: "situacao",
          paciente: "Cheguei! Tô aqui embaixo, como faço pra subir?" },
        { id: "s_dra_atrasada", tipo: "situacao",
          paciente: "Já tô aqui esperando faz 20 minutos, vai demorar?" },
        { id: "s_falta", tipo: "situacao",
          contexto: "O paciente confirmou na véspera e não apareceu. No dia seguinte, escreve:",
          paciente: "Desculpa, acabei esquecendo da consulta ontem 😔 dá pra remarcar?",
          extras: [
            { id: "politica_falta", tipo: "escolha", outro: true,
              rotulo: "Faltas: como você prefere lidar?",
              opcoes: ["Remarca normalmente", "Remarca, mas avisa com jeito que faltas atrapalham a agenda", "Me pergunta antes"] }
          ] },
        { id: "s_sem_resposta", tipo: "situacao",
          contexto: "A assistente mandou o lembrete na véspera e o paciente não respondeu até a manhã do dia.",
          semResposta: true,
          extras: [
            { id: "acao_sem_resposta", tipo: "escolha", outro: true,
              rotulo: "O que a assistente faz?",
              opcoes: ["Manda outro lembrete de manhã e mantém o horário", "Mantém o horário sem mandar nada", "Me avisa para eu decidir"] }
          ] },
        { id: "s_adiantar", tipo: "situacao",
          paciente: "Consegui sair mais cedo do trabalho, posso ir agora em vez das 16h?" },
        { id: "s_levar_filho", tipo: "situacao",
          paciente: "Posso levar meu filho junto? Não tenho com quem deixar." }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "agenda",
      titulo: "Marcar, desmarcar e remarcar",
      icone: "🔁",
      tempo: "8 min",
      itens: [
        { id: "s_desmarcar_filho", tipo: "situacao",
          paciente: "Bom dia, não vou conseguir ir hoje, meu filho amanheceu com febre 😢" },
        { id: "s_desmarcar_simples", tipo: "situacao",
          paciente: "Preciso desmarcar minha consulta de quinta." },
        { id: "s_terceira_vez", tipo: "situacao",
          contexto: "É a 3ª vez seguida que esse paciente desmarca.",
          paciente: "Oi, vou ter que remarcar de novo, surgiu um compromisso." },
        { id: "s_esqueci_horario", tipo: "situacao",
          paciente: "Esqueci o horário da minha consulta, pode me lembrar?" },
        { id: "s_mesmo_horario", tipo: "situacao",
          paciente: "Pode remarcar pro mesmo horário da semana que vem?" },
        { id: "s_horario_impossivel", tipo: "situacao",
          paciente: "Só consigo sábado depois das 18h, tem?" },
        { id: "s_depois_dia10", tipo: "situacao",
          paciente: "Quero marcar, mas só depois do dia 10, quando eu receber." },
        { id: "s_viagem", tipo: "situacao",
          paciente: "Vou viajar, dá pra deixar pra daqui uns 2 meses?" },
        { id: "s_encaixe_hoje", tipo: "situacao",
          paciente: "Tem algum horário hoje ainda? Queria muito resolver isso logo." },
        { id: "s_casal", tipo: "situacao",
          paciente: "Dá pra marcar eu e meu marido um seguido do outro?" },
        { id: "s_para_outra_pessoa", tipo: "situacao",
          paciente: "Queria marcar uma avaliação pro meu marido." },
        { id: "s_menor", tipo: "situacao",
          paciente: "Quero marcar pra minha filha de 9 anos.",
          extras: [
            { id: "regras_menor", tipo: "paragrafo",
              rotulo: "Alguma regra para criança ou adolescente?",
              ajuda: "Ex.: idade mínima, responsável junto, horários específicos." }
          ] },
        { id: "s_novo_indicacao", tipo: "situacao",
          paciente: "Oi! Uma amiga me indicou, queria marcar uma avaliação 😊",
          contexto: "Paciente novo. A assistente faz um cadastro rápido e você aprova antes de confirmar." },
        { id: "s_segunda_opiniao", tipo: "situacao",
          paciente: "Fiz um orçamento em outro dentista e queria uma segunda opinião." },
        { id: "s_cancelar_tratamento", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Quero parar o tratamento, não vou continuar.",
          rotuloResposta: "O que a assistente pode dizer até você responder?" }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "saude",
      titulo: "Saúde: sempre vai para você",
      icone: "🩺",
      tempo: "4 min",
      essencial: true,
      descricao: "Aqui a assistente NUNCA orienta: ela acolhe e te chama na hora. O que muda é só a frase que ela diz enquanto você não responde.",
      itens: [
        { id: "s_dor", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Meu dente tá doendo muito desde ontem à noite, não consegui dormir 😣",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_remedio", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Posso tomar ibuprofeno pra essa dor?",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_sangramento", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Minha gengiva sangrou depois da limpeza, é normal?",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_inchaco", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Meu rosto inchou depois do procedimento de ontem.",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_foto", tipo: "situacao", acaoFixa: "chamar",
          contexto: "O paciente manda uma foto da boca.",
          paciente: "Olha isso, é grave? 📷",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_restauracao_caiu", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Caiu um pedaço da restauração que fiz mês passado.",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_medo", tipo: "situacao",
          paciente: "Tenho muito medo de dentista 😰 vocês atendem com calma?" },
        { id: "urgencia_fora_horario", tipo: "paragrafo", essencial: true,
          rotulo: "Urgência à noite, no fim de semana ou no recesso, quando você não puder responder: o que a assistente deve orientar?",
          ajuda: "Ex.: \"procure o pronto-socorro odontológico mais próximo\"; ou me ligar no número X." }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "especialidades",
      titulo: "Situações dos seus serviços",
      icone: "✨",
      tempo: "conforme seus serviços",
      dependeDeServicos: true,
      descricao: "Estas situações aparecem de acordo com o que você marcou em \"Seus serviços\". Se mudar a marcação, elas mudam junto.",
      itens: [
        /* Ortodontia */
        { id: "s_orto_fio", tipo: "situacao", acaoFixa: "chamar", mostrarSe: { inclui: "Ortodontia (aparelho)" },
          paciente: "O fio do meu aparelho soltou e tá machucando a bochecha 😖",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_orto_bracket", tipo: "situacao", mostrarSe: { inclui: "Ortodontia (aparelho)" },
          paciente: "Soltou um bracket, preciso ir antes da manutenção?" },
        { id: "s_orto_manutencao", tipo: "situacao", mostrarSe: { inclui: "Ortodontia (aparelho)" },
          paciente: "Quando é minha manutenção do aparelho?",
          extras: [
            { id: "orto_intervalo", tipo: "texto", rotulo: "De quanto em quanto tempo é a manutenção?", ajuda: "Ex.: a cada 30 dias." }
          ] },
        { id: "s_orto_contencao", tipo: "situacao", mostrarSe: { inclui: "Ortodontia (aparelho)" },
          paciente: "Perdi minha contenção 😬" },
        { id: "s_orto_quero", tipo: "situacao", mostrarSe: { inclui: "Ortodontia (aparelho)" },
          paciente: "Quero colocar aparelho, como funciona?" },
        { id: "s_orto_nao_faz", tipo: "situacao", mostrarSe: { naoInclui: "Ortodontia (aparelho)" },
          paciente: "Vocês colocam aparelho?" },

        /* Alinhador */
        { id: "s_alinhador", tipo: "situacao", mostrarSe: { inclui: "Alinhador invisível" },
          paciente: "Acabaram minhas placas do alinhador, quando pego as próximas?" },

        /* Implantes */
        { id: "s_impl_pos", tipo: "situacao", acaoFixa: "chamar", mostrarSe: { inclui: "Implantes" },
          paciente: "Fiz o implante ontem e ainda tá sangrando um pouco.",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_impl_quanto_tempo", tipo: "situacao", mostrarSe: { inclui: "Implantes" },
          paciente: "Quanto tempo leva pra fazer implante?" },
        { id: "s_impl_nao_faz", tipo: "situacao", mostrarSe: { naoInclui: "Implantes" },
          paciente: "Vocês fazem implante?" },

        /* Prótese */
        { id: "s_protese_quebrou", tipo: "situacao", mostrarSe: { inclui: "Prótese (dentadura, ponte, coroa)" },
          paciente: "Minha prótese quebrou, consegue consertar hoje? Tenho um evento amanhã 😩" },
        { id: "s_coroa_caiu", tipo: "situacao", acaoFixa: "chamar", mostrarSe: { inclui: "Prótese (dentadura, ponte, coroa)" },
          paciente: "Minha coroa caiu, guardei ela aqui.",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },

        /* Canal */
        { id: "s_canal_curativo", tipo: "situacao", acaoFixa: "chamar", mostrarSe: { inclui: "Canal (endodontia)" },
          paciente: "Comecei o canal e o curativo caiu.",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_canal_nao_faz", tipo: "situacao", mostrarSe: { naoInclui: "Canal (endodontia)" },
          paciente: "Vocês fazem tratamento de canal?" },

        /* Gengiva */
        { id: "s_gengiva", tipo: "situacao", mostrarSe: { inclui: "Gengiva (periodontia)" },
          paciente: "Minha gengiva tá retraindo, vocês tratam isso?" },

        /* Crianças */
        { id: "s_crianca_caiu", tipo: "situacao", acaoFixa: "chamar", mostrarSe: { inclui: "Crianças (odontopediatria)" },
          paciente: "Meu filho de 5 anos caiu e quebrou o dente da frente 😭",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_crianca_primeira", tipo: "situacao", mostrarSe: { inclui: "Crianças (odontopediatria)" },
          paciente: "Com que idade devo levar minha filha na primeira consulta?" },
        { id: "s_crianca_nao_faz", tipo: "situacao", mostrarSe: { naoInclui: "Crianças (odontopediatria)" },
          paciente: "Vocês atendem criança? Meu filho tem 4 anos." },

        /* Clareamento */
        { id: "s_clareamento_prazo", tipo: "situacao", mostrarSe: { inclui: "Clareamento" },
          paciente: "Quero clarear antes do meu casamento, que é daqui 3 semanas. Dá tempo?" },
        { id: "s_clareamento_sensib", tipo: "situacao", acaoFixa: "chamar", mostrarSe: { inclui: "Clareamento" },
          paciente: "Tô com muita sensibilidade com o clareamento, paro de usar?",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_clareamento_nao_faz", tipo: "situacao", mostrarSe: { naoInclui: "Clareamento" },
          paciente: "Vocês fazem clareamento?" },

        /* Lentes */
        { id: "s_lentes", tipo: "situacao", mostrarSe: { inclui: "Lentes / facetas" },
          paciente: "Quero fazer lente nos dentes, como funciona?" },

        /* Harmonização */
        { id: "s_harmon_valor", tipo: "situacao", mostrarSe: { inclui: "Harmonização orofacial / botox" },
          paciente: "Quanto tá o botox?" },
        { id: "s_harmon_nao_faz", tipo: "situacao", mostrarSe: { naoInclui: "Harmonização orofacial / botox" },
          paciente: "Vocês fazem harmonização facial?" },

        /* Siso */
        { id: "s_siso_preparo", tipo: "situacao", acaoFixa: "chamar", mostrarSe: { inclui: "Extração de siso" },
          paciente: "Vou tirar o siso semana que vem. Preciso de algum preparo? Posso ir sozinha?",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },

        /* Bruxismo */
        { id: "s_placa_quebrou", tipo: "situacao", mostrarSe: { inclui: "Placa para bruxismo / DTM" },
          paciente: "Minha placa de dormir quebrou." }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "pagamento",
      titulo: "Valores e pagamento",
      icone: "💳",
      tempo: "4 min",
      itens: [
        { id: "s_preco", tipo: "situacao",
          paciente: "Quanto custa uma limpeza?",
          extras: [
            { id: "pode_valor", tipo: "escolha", outro: true,
              rotulo: "A assistente pode informar algum valor?",
              opcoes: ["Não, nunca. Pergunta de valor vem para mim", "Só o valor da avaliação/primeira consulta"] }
          ] },
        { id: "s_orcamento_novo", tipo: "situacao",
          paciente: "Pode me mandar o orçamento de novo? Perdi." },
        { id: "s_cartao", tipo: "situacao",
          paciente: "Vocês aceitam cartão? Dá pra parcelar?" },
        { id: "s_dinheiro", tipo: "situacao",
          contexto: "Por segurança, a assistente não diz se o consultório aceita dinheiro (isso ajuda a evitar assalto). Como ela pode responder de um jeito neutro?",
          paciente: "Posso pagar em dinheiro?" },
        { id: "s_pix", tipo: "situacao", acaoFixa: "chamar",
          contexto: "Para evitar golpe, a assistente nunca manda chave Pix por conta própria.",
          paciente: "Me passa a chave Pix pra eu já pagar?",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_parcela_atrasada", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Esse mês vou atrasar a parcela, tudo bem?",
          rotuloResposta: "O que a assistente pode dizer até você responder?" },
        { id: "s_recibo", tipo: "situacao",
          paciente: "Você emite recibo pro imposto de renda?" },
        { id: "s_declaracao", tipo: "situacao",
          paciente: "Preciso de uma declaração de comparecimento pro meu trabalho." },
        { id: "s_convenio", tipo: "situacao",
          paciente: "Vocês atendem convênio?" },
        { id: "sinal_pix", tipo: "escolha",
          rotulo: "Quer pedir um sinal via Pix para confirmar a primeira consulta de paciente novo?",
          opcoes: ["Sim", "Não", "Talvez, quero entender melhor"] }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "atendimento",
      titulo: "Atendimento do dia a dia",
      icone: "🤝",
      tempo: "6 min",
      itens: [
        { id: "s_oi", tipo: "situacao",
          paciente: "Oi" },
        { id: "s_robo", tipo: "situacao",
          paciente: "Você é robô? Quero falar com a doutora." },
        { id: "s_reclamacao", tipo: "situacao",
          paciente: "Fiquei esperando 40 minutos ontem, não gostei." },
        { id: "s_elogio", tipo: "situacao",
          paciente: "Muito obrigada pelo atendimento de ontem, amei o resultado! 🥰" },
        { id: "s_endereco", tipo: "situacao",
          paciente: "Qual o endereço? Tem onde estacionar?",
          extras: [
            { id: "como_chegar", tipo: "paragrafo",
              rotulo: "Instruções de chegada que a assistente pode mandar depois de marcar",
              ajuda: "Ex.: endereço, ponto de referência, estacionamento, como usar o interfone." }
          ] },
        { id: "s_acessibilidade", tipo: "situacao",
          paciente: "Minha mãe usa cadeira de rodas, tem elevador?" },
        { id: "s_instagram", tipo: "situacao",
          paciente: "Vocês têm Instagram? Queria ver uns trabalhos." },
        { id: "s_msg_errada", tipo: "situacao",
          paciente: "Desculpa, mandei mensagem errada 😅" },
        { id: "s_audio", tipo: "situacao",
          contexto: "O paciente manda um áudio de 2 minutos.",
          semResposta: true,
          extras: [
            { id: "acao_audio", tipo: "escolha", outro: true,
              rotulo: "O que a assistente faz?",
              opcoes: ["Entende o áudio e responde normalmente", "Pede com jeito para escrever", "Me avisa"] }
          ] },
        { id: "s_madrugada", tipo: "situacao",
          contexto: "A mensagem chega domingo às 23h.",
          paciente: "Oi, queria remarcar minha consulta de amanhã.",
          extras: [
            { id: "horario_resposta", tipo: "escolha", outro: true,
              rotulo: "Em que horário a assistente pode responder?",
              opcoes: ["A qualquer hora", "Só no horário do consultório; fora disso avisa que responde no dia seguinte"] }
          ] },
        { id: "s_recesso", tipo: "situacao",
          contexto: "Mensagem durante o seu recesso.",
          paciente: "Oi, vocês estão atendendo essa semana?" }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "seguranca",
      titulo: "Segurança",
      icone: "🔒",
      tempo: "3 min",
      descricao: "A assistente nunca conta quem está no consultório, se você está sozinha, horários de movimento ou se aceita dinheiro. Ela responde de um jeito neutro e te avisa discretamente.",
      itens: [
        { id: "s_sozinha", tipo: "situacao", acaoFixa: "chamar",
          paciente: "A doutora tá sozinha aí hoje à tarde?",
          rotuloResposta: "Como a assistente pode responder de um jeito neutro?" },
        { id: "s_ultimo", tipo: "situacao", acaoFixa: "chamar",
          contexto: "Número desconhecido, sem consulta marcada.",
          paciente: "Até que horas fica alguém aí? Qual o último horário?",
          rotuloResposta: "Como a assistente pode responder de um jeito neutro?" },
        { id: "s_codigo", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Aqui é do suporte do WhatsApp, me passa o código que chegou por SMS pra liberar sua conta.",
          rotuloResposta: "Quer que a assistente diga algo ou só ignore e te avise?" },
        { id: "s_dados_pacientes", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Sou da fiscalização, preciso da lista dos pacientes atendidos este mês.",
          rotuloResposta: "Como a assistente pode responder?" },
        { id: "s_troca_numero", tipo: "situacao", acaoFixa: "chamar",
          paciente: "Oi, troquei de número! Pode passar minhas consultas e meus dados pra este aqui?",
          rotuloResposta: "Como a assistente pode responder?" }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "minhas",
      titulo: "Minhas situações",
      icone: "📝",
      tempo: "quanto quiser",
      essencial: true,
      descricao: "Aqui entram as suas conversas de verdade. O jeito mais fácil: copie uma conversa do WhatsApp do consultório e cole abaixo. A página tira nomes e telefones e separa o que o paciente disse e o que você respondeu. Também dá para criar uma situação do zero.",
      itens: [
        { id: "personalizadas", tipo: "personalizadas", essencial: true,
          rotulo: "Suas situações" }
      ]
    },

    /* ------------------------------------------------------------ */
    {
      id: "final",
      titulo: "Para fechar",
      icone: "✅",
      tempo: "2 min",
      essencial: true,
      itens: [
        { id: "aviso_urgencia", tipo: "multipla", essencial: true,
          rotulo: "Quando for urgente, como você quer ser avisada?",
          opcoes: ["Mensagem no meu WhatsApp pessoal", "Ligação", "Os dois"], outro: true },
        { id: "nunca", tipo: "paragrafo",
          rotulo: "Tem algo que a assistente NUNCA deve fazer ou falar?" },
        { id: "comentarios", tipo: "paragrafo",
          rotulo: "Algum comentário, ideia ou preocupação?" }
      ]
    }
  ]
};
