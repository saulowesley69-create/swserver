#!/bin/bash
# joga no emulador, tira prints e mede velocidade, comparando com o Lumo atual
mkdir -p prints; P=com.swgames.lumo.nativo; adb install -r Lumo-Nativo.apk; adb logcat -c; adb shell settings put secure immersive_mode_confirmations confirmed
foto() { adb exec-out screencap -p > prints/$1.png; }
for i in 1 2 3; do adb shell am force-stop $P; sleep 1; echo "NATIVO abre: $(adb shell am start -W -n $P/.Principal | grep TotalTime)" >> prints/medidas.txt; sleep 2; done; foto menu
adb shell am force-stop $P; adb shell am start -n $P/.Principal --es tela fases; sleep 3; foto fases
adb shell am force-stop $P; adb shell am start -n $P/.Principal --es tela pausa; sleep 3; foto pausa
for f in 1 12 30 41 77 104 133 150; do adb shell am force-stop $P; adb shell am start -n $P/.Principal --ei auto $f; sleep 1.0; [ $f = 41 ] && foto jogo_inicio; sleep 2; foto luz_$f; [ $f -gt 100 ] && sleep 22; sleep 7; foto fim_$f; done
adb shell am force-stop $P; adb shell am start -n $P/.Principal; sleep 2; adb shell input tap 540 1390; sleep 2; foto toque; adb shell input keyevent 4; sleep 3; foto voltar
adb shell input keyevent 3; sleep 1; adb shell am start -n $P/.Principal; sleep 1; foto reabriu
echo "memoria nativo: $(adb shell dumpsys meminfo $P | grep -m1 'TOTAL PSS')" >> prints/medidas.txt
adb logcat -d -s LUMOTESTE LUMOFPS LUMO AndroidRuntime:E > prints/registro.txt
curl -sSL -o lumo.apk https://github.com/saulowesley69-create/swserver/releases/download/lumo-v78/Lumo.apk && adb install -r lumo.apk; W=com.swgames.lumo
for i in 1 2 3; do adb shell am force-stop $W; sleep 1; echo "ATUAL abre: $(adb shell am start -W -n $W/.MainActivity | grep TotalTime)" >> prints/medidas.txt; sleep 8; done; foto atual
echo "memoria atual: $(adb shell dumpsys meminfo $W | grep -m1 'TOTAL PSS')" >> prints/medidas.txt; cat prints/medidas.txt; true
