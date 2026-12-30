# mHBOS

Um molde de sistema para empresas de qualquer tipo. A empresa instala, cria os seus processos, liga uns aos outros e escolhe que dados guarda. Em cada etapa trabalha uma pessoa, um agente de IA ou uma função. As decisões são sempre de uma pessoa.

> **Situação:** versão 2.3, de 30/12/2026: a 2.2, aprovada em 29/12/2026, mais a regra do item que os outros do pedido esperam (D-149). O banco e os contratos estão desenhados e provados, agora com o context e o centralizador de cada assunto, e a fundação do repositório está pronta: conferência e publicação automáticas. As regras do sistema, em código, vêm na fase 3.

## Por onde começar

1. [`00_LEIA_PRIMEIRO.md`](00_LEIA_PRIMEIRO.md): o que é o pacote, a ordem de leitura e as regras de trabalho.
2. [`REVISAO_2.0.md`](REVISAO_2.0.md): a versão 2 em uma página.
3. [`ONDE_PARAMOS.md`](ONDE_PARAMOS.md): onde o trabalho está e o próximo passo.

## Conferir o pacote

Precisa de Python 3.11, com `jsonschema`, e de Node 22.18.

```bash
(cd contratos && npm ci) && (cd motor/d1 && npm ci)
python3 testes/bateria.py            # tudo, uns 6 minutos
python3 testes/bateria.py --rapido   # menos rodadas sorteadas e sem o D1
```
