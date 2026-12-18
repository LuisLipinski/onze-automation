# Matriz de interface Android

O inventário executável está em `frontend-flows.json`. O contrato compara as 30 rotas do código mobile com o inventário e os 74 IDs com os testes. Cada resultado aprovado deve carregar evidência de comandos Appium e assertions nativos; visitas HTTP de preparação não contam como execução de UI.

| Área | Cenários | Verificações principais |
|---|---|---|
| Permissão de notificações | N01–N02 | Recusa no diálogo nativo, bloqueio prévio, navegação/presença e retorno ao primeiro plano sem repetir REQUEST_PERMISSIONS. |
| Biometria Android | B01–B04 | Cadastro no sistema, autenticação, digital desconhecida, cancelamento, senha de outra conta, vínculo preservado, desativação com revogação, JWT vencido em dois reinícios e nova tentativa após HTTP 503 sem digitar senha. |
| Galeria e imagens | Y01–Y03 | Cancelar seletor, selecionar arquivo real, recortar, criar/editar grupo, falha de armazenamento e reenvio, dimensões e bytes recebidos pela API; logo no início, ao vivo e na escalação do próximo jogo. |
| Acesso e navegação | A01–A07 | Credenciais inválidas, cadastro, recuperação real de código, código incorreto, persistência/logout, tabs, convite profundo com autenticação. |
| Grupos e administração | G01–G10 | Três etapas de criação, validação, convite/renovação/compartilhamento nativo, menus por papel, todas as 11 permissões configuráveis, promoção sem funções, transferência, rebaixamento/remoção, exclusão/aviso e saída. |
| Perfis e níveis | P01–P04 | Posições, segunda posição, goleiro voluntário, pé dominante, avaliação técnica editável pelo admin e consulta própria sem edição, validação de perfil incompleto. |
| Jogos e séries | M01–M10 | Seletores de calendário/relógio Android, jogo avulso/semanal pago, PIX/isenção, validação de formulário, RSVP/desabilitação, próxima ocorrência fechada/independência, configuração, convidados, cancelamento individual/série e decisão abaixo do mínimo/extensão. |
| Fila e goleiros | W01–W04 | Vagas reservadas, posição na fila e saída, primeiro reserva no gol após prazo, preferência por membro/convidado, aluguel e remoção. |
| Pagamentos | F01–F06 | Informar, rejeitar e confirmar; cobrança sem alterar recebimento; privacidade de créditos vazios e preenchidos, inclusive alteração do parâmetro da rota; compartilhamento por membro; crédito em lote após cancelamento. |
| Times | T01–T03 | Formação/regeneração, compartilhamento de imagem, consulta sem edição, ferramenta de teste desligada/rota bloqueada, posição/time/reserva manual e unicidade. |
| Jogo ao vivo | L01–L16 | Início/nomes, gol/assistência/contra e exclusão, chute/escanteio/correção, falta com vítima e autor, pênalti convertido/perdido/desfazimento vinculado, dois amarelos/vermelho/exclusão, tempos/acréscimos/prorrogação, finalização/reset, espectador/evento ao vivo, escolha de batedores/cobranças/vencedor. |
| Estatísticas | S01–S05 | Todas as métricas, textos e ordem real nos desempates por gols e assistências, temporada nova/fechada/geral, histórico pessoal e abertura de jogo, estado vazio e restrição de iniciar temporada. |

## Critério de aprovação

Oito partes independentes, 74/76 cenários aprovados, 30/30 rotas/guardas observadas e pelo menos um comando e uma assertion nativos em cada cenário. O gate recusa revisões divergentes, IDs ausentes/duplicados, falhas e testes ignorados. O JSON inclui revisões e contadores de evidência; o HTML inclui screenshots e, em falhas, a hierarquia Android e os logs nativos de crash e da aplicação.

`join/[code]` e `dev-test-data` são rotas de redirecionamento/guarda: o teste verifica o destino e o bloqueio esperado. A ferramenta opcional permanece falsa no backend desta matriz, como na configuração normal; seus cinco endpoints habilitados já pertencem à suíte HTTP separada.

## Limites

A contagem representa esta matriz funcional e não prova 100% de linhas, branches, pixels, controles ou combinações de dados. A lógica real da API e o banco são usados; e-mail/mídia/Expo ficam nas fronteiras isoladas já documentadas no backend. Por padrão, a permissão de notificações é concedida no emulador; N01 e N02 exercitam recusa e bloqueio nativos; o APK de receita v2 omite o projeto EAS e desativa FCM auto-init para isolar o registro remoto. A regressão protege contra o ciclo de `REQUEST_PERMISSIONS` encontrado no mobile `3f02636` e corrigido em `1cdf1f4`. O compartilhamento abre o seletor Android sem enviar a WhatsApp ou destinatários. Biometria em aparelhos físicos, captura por câmera (o app atual usa seleção da galeria), entrega real de notificações/provedores, aparelhos/versões adicionais, acessibilidade com leitor de tela, carga e funcionalidades futuras não estão declarados como validados por esta matriz.

B01–B04 usam o serviço biométrico Android com uma digital cadastrada no emulador e amostras do sensor simulado. B03 avança apenas o relógio de autenticação para vencer o JWT; a digital renova o acesso em dois ciclos, e a lista de grupos é carregada pela API real em cada entrada. B04 recebe HTTP 503 controlado e confirma que uma nova tentativa ainda usa a digital. Y01–Y03 usam o seletor e o editor nativos e enviam o arquivo real; apenas a fronteira de armazenamento é local, servindo os bytes recebidos em vez de chamar o provedor externo.

## Duas partidas simultâneas no mesmo grupo

`UI-L17` forma e inicia as duas partidas pelo Android, retorna à primeira e registra um gol para um jogador da escalação original. As verificações HTTP conferem identidades distintas de membros, IDs de escalação distintos por partida, persistência do gol no primeiro jogo e placar/eventos inalterados no segundo. Ambos permanecem em andamento.

Jogadores reais já escalados em uma partida em andamento são identificados e bloqueados na geração e no início de outro jogo (`PLAYER_ALREADY_IN_LIVE_MATCH`). Jogadores de teste são sempre novos por partida, sem apagar identidades da primeira. UI-L18 valida o aviso nativo.
