# ESP32 Industrial Monitor Dashboard

Dashboard web interativa para monitoramento ambiental industrial, baseada em um projeto com ESP32 simulado no [Wokwi](https://wokwi.com/). Replica fielmente a lógica do firmware embarcado — estados, atuadores e reações — em uma interface visual moderna e imersiva.

> Roda 100% localmente no navegador. Sem servidor, sem dependências para instalar.

---

## Demo

![Status Normal](https://img.shields.io/badge/Status-Normal-10b981?style=flat-square)
![Tecnologia](https://img.shields.io/badge/Tech-HTML%20%2F%20CSS%20%2F%20JS-06b6d4?style=flat-square)
![Plataforma](https://img.shields.io/badge/Plataforma-ESP32%20Wokwi-f97316?style=flat-square)
![Licença](https://img.shields.io/badge/Licença-MIT-6366f1?style=flat-square)

---

## Funcionalidades

### 6 Sensores em Tempo Real
Cada sensor possui faixas de estado bem definidas que espelham o código do ESP32:

| Sensor | Unidade | Faixas |
|---|---|---|
| Temperatura Ambiente | °C | Baixo / Ideal / Elevado / Crítico |
| Umidade Relativa | % | Baixo / Ideal / Elevado / Crítico |
| Luminosidade | lux | Baixo / Ideal / Elevado / Crítico |
| Concentração de Gás | ppm | Normal / Alerta / Perigo / Crítico |
| Temperatura de Processo | °C | Baixo / Ideal / Elevado / Crítico |
| Nível do Tanque | % | Crítico / Baixo / Ideal / Cheio |

### Atuadores Virtuais
- **LED** — apaga, acende sólido ou pisca conforme a lógica do firmware
- **Buzzer** — gera sons reais via Web Audio API com padrões distintos por nível de urgência

### Motion Design Avançado
- Cards pulsam, brilham e mudam de cor conforme o estado
- Gás crítico → efeito glitch no card
- Temperatura/tanque crítico → animação shake
- Overlay de vinheta cobre a tela em estados críticos (vermelho ou âmbar)
- LED com brilho animado; buzzer com ondas sonoras visuais

### 6 Cenários de Simulação
| Cenário | Descrição |
|---|---|
| ✅ Normal | Sistema operando em condições ideais |
| ⚠️ Vazamento Leve | Gás em nível de atenção (350 ppm) |
| 🚨 Gás Crítico | Evacuação necessária (920 ppm) |
| 🔥 Temp. Crítica | Superaquecimento ambiente e de processo |
| 🫙 Tanque Vazio | Nível crítico no tanque principal (4%) |
| 💀 Multi-Alerta | Falhas simultâneas em múltiplos sensores |

### Log de Transmissão em Nuvem
Simula o envio de dados via MQTT/API REST com JSON colorido e atualização automática a cada 5 segundos.

### Simulação Automática
Toggle que faz os valores derivarem suavemente, simulando variação ambiental real sem interação manual.

---

## Como usar

1. Clone o repositório:
```bash
git clone https://github.com/rodrigo-silvaXD/esp32-industrial-monitor.git
```

2. Abra o arquivo `index.html` diretamente no navegador:
```bash
# Windows
start index.html

# macOS
open index.html

# Linux
xdg-open index.html
```

Não é necessário nenhum servidor, build ou instalação de dependências.

> **Fontes:** A interface usa fontes do Google Fonts (Orbitron, Inter, JetBrains Mono). Com internet, carregam automaticamente. Sem internet, o navegador usa fontes do sistema — a funcionalidade não é afetada.

> **Som:** O navegador exige uma interação do usuário antes de permitir áudio. Mova qualquer slider ou clique em qualquer botão para ativar o som.

---

## Estrutura do Projeto

```
esp32-industrial-monitor/
├── index.html   # Estrutura da interface
├── style.css    # Tema dark mode + animações + motion design
├── app.js       # Lógica completa do sistema (estados, atuadores, áudio, log)
└── README.md
```

---

## Lógica de Estados (espelho do firmware ESP32)

A função `getState(sensorId, value)` itera sobre as faixas de cada sensor e retorna o primeiro estado cujo `threshold` seja maior que o valor atual — exatamente como uma cadeia de `if/else if` no firmware:

```javascript
// Exemplo: Concentração de Gás
ranges: [
  { name: 'ideal',  threshold: 200,      led: false, buzzer: false },
  { name: 'alerta', threshold: 500,      led: true,  buzzer: false },
  { name: 'perigo', threshold: 800,      led: true,  buzzer: true  },
  { name: 'critico',threshold: Infinity, led: true,  buzzer: true  },
]
```

O LED acende se **qualquer** sensor estiver em estado que exige `led: true`. O buzzer dispara se **qualquer** sensor estiver em estado que exige `buzzer: true`. O status global reflete o pior estado entre todos os sensores.

---

## Tecnologias

- **HTML5** — estrutura semântica
- **CSS3** — custom properties, CSS Grid, keyframe animations, transitions
- **JavaScript (ES6+)** — vanilla JS, Web Audio API, requestAnimationFrame
- **Google Fonts** — Orbitron, Inter, JetBrains Mono

---

## Licença

MIT — livre para uso, modificação e distribuição.
