# Lumo: checklist da Play Store (NADA foi publicado)

## Antes de publicar (so voce pode fazer)
1. **AdMob**: crie o app "Lumo" (Android) e 3 blocos de anuncio: Banner, Intersticial, Premiado.
   Troque os IDs de TESTE em `Lumo/app/build.gradle` (ADMOB_APP_ID, ADMOB_BANNER, ADMOB_INTERSTITIAL, ADMOB_REWARDED).
2. **app-ads.txt**: ja existe `app-ads.txt` nesta pasta. Publique no site do desenvolvedor (raiz do dominio cadastrado na Play).
3. **Politica de privacidade**: `privacidade.html` (pt e en). Hospede num link publico e coloque seu e-mail no lugar de `[SEU E-MAIL]`.
4. **Play Console**: criar app > nome "Lumo: Puzzle de Luz" > cole os textos de `textos.md` > envie `icone_512.png`, `feature_graphic_1024x500.png` e as capturas de `screenshots/`.
5. **Classificacao de conteudo**: jogo de puzzle sem violencia (responda o questionario).
6. **Seguranca dos dados**: declare "dados de dispositivo (ID de publicidade) usados por anuncios (AdMob)". Nenhum dado pessoal e coletado pelo jogo.
7. **Publico-alvo**: 13+ (ou "todos", mas com anuncios o AdMob exige configurar "voltado a criancas" corretamente). Sugestao: 13+.
8. Envie o **Lumo.aab** (Releases do GitHub, tag lumo-vN) para teste interno primeiro.

## O que ja esta pronto
- Jogo com 90 fases, 6 mundos, estrelas, desfazer, reiniciar, dica (anuncio premiado), pt/en.
- Anuncios: banner embaixo, tela cheia a cada 3 fases (com intervalo minimo), premiado para dica. Consentimento (UMP) incluido.
- Pacote `com.swgames.lumo`, versao 1.0.0 (versionCode 1).
