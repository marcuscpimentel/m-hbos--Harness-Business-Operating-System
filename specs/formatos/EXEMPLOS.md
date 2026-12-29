# Exemplos completos

Servem só para mostrar o formato. Não são modelos nem processos de uma empresa. Os mesmos exemplos rodam nos testes.

## Exemplo completo: post para cliente

Estes são os arquivos que rodaram na prova. Os nomes são de uma empresa fictícia.

### Processo Post estático

```json
{
 "peca": "processo",
 "nome": "post_estatico",
 "setor": "Marketing",
 "recebe": [
  {
   "chave": "tema",
   "tipo": "texto",
   "obrigatoria": true
  },
  {
   "chave": "cliente",
   "tipo": "referencia",
   "obrigatoria": false
  }
 ],
 "etapas": [
  {
   "apelido": "briefing",
   "nome": "Escrever o briefing",
   "quem": "agente",
   "recebe": {
    "tema": "{{recebe.tema}}",
    "cliente": "{{recebe.cliente}}"
   },
   "conexoes": {
    "tabelas": [
     {
      "conexao": "cliente",
      "acoes": [
       "ler"
      ]
     },
     {
      "conexao": "contato",
      "acoes": [
       "ler"
      ]
     }
    ]
   },
   "funcoes": [
    {
     "funcao": "ficha_do_cliente",
     "momento": "antes",
     "parametros": {
      "cliente": {
       "do_processo": "{{recebe.cliente}}"
      }
     },
     "obrigatoria": false,
     "se_vazio": "seguir"
    }
   ],
   "modelo": {
    "lista": [
     "claude_medio",
     "codex"
    ],
    "se_acabar": "trocar_depois_esperar"
   },
   "entrega": [
    {
     "chave": "texto",
     "tipo": "texto_longo"
    }
   ]
  },
  {
   "apelido": "legenda",
   "nome": "Escrever a legenda",
   "quem": "agente",
   "recebe": {
    "briefing": "{{briefing.texto}}"
   },
   "entrega": [
    {
     "chave": "legenda",
     "tipo": "texto_longo"
    }
   ],
   "compartilha": [
    "legenda"
   ]
  },
  {
   "apelido": "arte",
   "nome": "Montar a arte no Figma",
   "quem": "agente",
   "recebe": {
    "briefing": "{{briefing.texto}}",
    "legenda": "{{legenda.legenda}}",
    "modelo": "arquivo-modelo-do-figma"
   },
   "conexoes": {
    "arquivos": [
     {
      "conexao": "drive",
      "acoes": [
       "enviar"
      ]
     }
    ],
    "mcp": [
     {
      "conexao": "figma",
      "acoes": [
       "ler_arquivo",
       "criar_quadro"
      ]
     }
    ]
   },
   "entrega": [
    {
     "chave": "arquivos",
     "tipo": "arquivo"
    }
   ]
  },
  {
   "apelido": "revisao",
   "nome": "Revisão interna",
   "quem": "pessoa",
   "ponto": true,
   "recebe": {
    "arquivos": "{{arte.arquivos}}"
   },
   "entrega": [
    {
     "chave": "arquivos",
     "tipo": "arquivo"
    }
   ]
  }
 ]
}
```

### Processo Avaliação do cliente

```json
{
 "peca": "processo",
 "nome": "avaliacao_do_cliente",
 "setor": "Atendimento",
 "recebe": [
  {
   "chave": "peca",
   "tipo": "arquivo",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "enviar",
   "nome": "Enviar ao cliente",
   "quem": "pessoa",
   "recebe": {
    "peca": "{{recebe.peca}}"
   },
   "entrega": [
    {
     "chave": "enviado_em",
     "tipo": "data"
    }
   ]
  },
  {
   "apelido": "resposta",
   "nome": "Registrar a resposta",
   "quem": "pessoa",
   "ponto": true,
   "recebe": {},
   "entrega": [
    {
     "chave": "resposta",
     "tipo": "opcao"
    },
    {
     "chave": "comentario",
     "tipo": "texto_longo"
    }
   ]
  }
 ],
 "entrega": [
  {
   "chave": "comentario",
   "tipo": "texto_longo",
   "de": "resposta"
  }
 ],
 "resultados": [
  "aprovado",
  "mudanca_na_arte"
 ],
 "resultado_de": [
  "resposta",
  "resposta"
 ],
 "avalia": {
  "aprova_quando": [
   "aprovado"
  ]
 }
}
```

### Processo Alteração de arte

```json
{
 "peca": "processo",
 "nome": "alteracao_de_arte",
 "setor": "Marketing",
 "recebe": [
  {
   "chave": "pedido",
   "tipo": "texto_longo",
   "obrigatoria": true
  },
  {
   "chave": "versao_anterior",
   "tipo": "arquivo",
   "obrigatoria": false
  }
 ],
 "etapas": [
  {
   "apelido": "ajustar",
   "nome": "Ajustar a arte no Figma",
   "quem": "agente",
   "recebe": {
    "pedido": "{{recebe.pedido}}"
   },
   "conexoes": {
    "arquivos": [
     {
      "conexao": "drive",
      "acoes": [
       "enviar"
      ]
     }
    ],
    "mcp": [
     {
      "conexao": "figma",
      "acoes": [
       "ler_arquivo",
       "criar_quadro"
      ]
     }
    ]
   },
   "entrega": [
    {
     "chave": "arquivos",
     "tipo": "arquivo"
    }
   ]
  }
 ]
}
```

### Processo Publicar post

```json
{
 "peca": "processo",
 "nome": "publicar_post",
 "setor": "Marketing",
 "recebe": [
  {
   "chave": "arquivos",
   "tipo": "arquivo",
   "obrigatoria": true
  },
  {
   "chave": "legenda",
   "tipo": "texto_longo",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "publicar",
   "nome": "Publicar",
   "quem": "pessoa",
   "recebe": {
    "arquivos": "{{recebe.arquivos}}",
    "legenda": "{{recebe.legenda}}"
   },
   "entrega": [
    {
     "chave": "link",
     "tipo": "link"
    }
   ]
  }
 ]
}
```

### Bloco Post para cliente

```json
{
 "peca": "bloco",
 "nome": "post_para_cliente",
 "recebe": [
  {
   "chave": "tema",
   "tipo": "texto",
   "obrigatoria": true
  },
  {
   "chave": "cliente",
   "tipo": "referencia",
   "obrigatoria": true
  }
 ],
 "comeca_em": "criar",
 "comeca_com": [
  {
   "tipo": "manual"
  }
 ],
 "compartilhado": [
  {
   "chave": "legenda",
   "tipo": "texto_longo",
   "grava": [
    "criar"
   ],
   "le": [
    "publicar"
   ]
  }
 ],
 "nos": [
  {
   "id": "criar",
   "processo": "post_estatico"
  },
  {
   "id": "avaliar",
   "processo": "avaliacao_do_cliente",
   "avalia": "criar"
  },
  {
   "id": "alterar",
   "processo": "alteracao_de_arte",
   "versao_de": "criar"
  },
  {
   "id": "publicar",
   "processo": "publicar_post"
  }
 ],
 "ligacoes": [
  {
   "de": "criar",
   "resultado": "pronto",
   "para": "avaliar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "peca": "{{de.arquivos}}"
   }
  },
  {
   "de": "avaliar",
   "resultado": "mudanca_na_arte",
   "para": "alterar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "pedido": "{{de.comentario}}"
   }
  },
  {
   "de": "alterar",
   "resultado": "pronto",
   "para": "avaliar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "peca": "{{de.arquivos}}"
   }
  },
  {
   "de": "avaliar",
   "resultado": "aprovado",
   "para": "publicar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "arquivos": "{{aprovada.criar.arquivos}}",
    "legenda": "{{bloco.legenda}}"
   }
  }
 ]
}
```

### Bloco Post da empresa

```json
{
 "peca": "bloco",
 "nome": "post_da_empresa",
 "recebe": [
  {
   "chave": "tema",
   "tipo": "texto",
   "obrigatoria": true
  }
 ],
 "comeca_em": "criar",
 "comeca_com": [
  {
   "tipo": "horario",
   "regra": "toda segunda, 8h"
  }
 ],
 "compartilhado": [
  {
   "chave": "legenda",
   "tipo": "texto_longo",
   "grava": [
    "criar"
   ],
   "le": [
    "publicar"
   ]
  }
 ],
 "nos": [
  {
   "id": "criar",
   "processo": "post_estatico"
  },
  {
   "id": "publicar",
   "processo": "publicar_post"
  }
 ],
 "ligacoes": [
  {
   "de": "criar",
   "resultado": "pronto",
   "para": "publicar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "arquivos": "{{de.arquivos}}",
    "legenda": "{{bloco.legenda}}"
   }
  }
 ]
}
```

## Segundo exemplo: encomenda de uma padaria

O mesmo motor, sem nenhuma mudança.

### Processo Anotar encomenda

```json
{
 "peca": "processo",
 "nome": "anotar_encomenda",
 "setor": "Balcão",
 "recebe": [
  {
   "chave": "contato",
   "tipo": "referencia",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "anotar",
   "nome": "Anotar o pedido",
   "quem": "pessoa",
   "recebe": {
    "contato": "{{recebe.contato}}"
   },
   "conexoes": {
    "tabelas": [
     {
      "conexao": "produto_servico",
      "acoes": [
       "ler"
      ]
     }
    ]
   },
   "entrega": [
    {
     "chave": "itens",
     "tipo": "lista"
    },
    {
     "chave": "para_quando",
     "tipo": "data"
    }
   ]
  }
 ]
}
```

### Processo Produzir item

```json
{
 "peca": "processo",
 "nome": "produzir_item",
 "setor": "Cozinha",
 "recebe": [
  {
   "chave": "item",
   "tipo": "json",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "fazer",
   "nome": "Fazer",
   "quem": "pessoa",
   "recebe": {
    "item": "{{recebe.item}}"
   },
   "entrega": [
    {
     "chave": "feito",
     "tipo": "texto"
    }
   ]
  }
 ]
}
```

### Processo Registrar a receber

```json
{
 "peca": "processo",
 "nome": "registrar_a_receber",
 "setor": "Caixa",
 "recebe": [
  {
   "chave": "itens",
   "tipo": "lista",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "somar",
   "nome": "Somar o valor",
   "quem": "funcao",
   "funcao": "calcular_valores",
   "recebe": {
    "itens": "{{recebe.itens}}"
   },
   "entrega": [
    {
     "chave": "total",
     "tipo": "numero"
    }
   ]
  },
  {
   "apelido": "gravar",
   "nome": "Conferir e gravar",
   "quem": "pessoa",
   "ponto": true,
   "recebe": {
    "total": "{{somar.total}}"
   },
   "conexoes": {
    "tabelas": [
     {
      "conexao": "Recebimentos",
      "acoes": [
       "gravar"
      ]
     }
    ]
   },
   "efeitos": [
    {
     "faz": "gravar",
     "tabela": "recebimento"
    }
   ],
   "entrega": [
    {
     "chave": "total",
     "tipo": "numero"
    }
   ]
  }
 ]
}
```

### Bloco Encomenda

```json
{
 "peca": "bloco",
 "nome": "encomenda",
 "recebe": [
  {
   "chave": "contato",
   "tipo": "referencia",
   "obrigatoria": true
  }
 ],
 "comeca_em": "anotar",
 "comeca_com": [
  {
   "tipo": "manual"
  }
 ],
 "compartilhado": [],
 "nos": [
  {
   "id": "anotar",
   "processo": "anotar_encomenda"
  },
  {
   "id": "fazer",
   "processo": "produzir_item"
  },
  {
   "id": "cobrar",
   "processo": "registrar_a_receber"
  }
 ],
 "ligacoes": [
  {
   "de": "anotar",
   "resultado": "pronto",
   "para": "fazer",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "para_cada": "{{de.itens}}",
   "passa": {
    "item": "{{item}}"
   }
  },
  {
   "de": "anotar",
   "resultado": "pronto",
   "para": "cobrar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "itens": "{{de.itens}}"
   }
  }
 ]
}
```

## Exemplos das outras peças

### Função Últimos posts

```json
{
 "peca": "funcao",
 "nome": "ultimos_posts",
 "faz": "Traz os últimos posts de um cliente",
 "recebe": [
  {
   "chave": "cliente",
   "tipo": "referencia",
   "obrigatoria": true
  },
  {
   "chave": "quantidade",
   "tipo": "numero",
   "obrigatoria": true
  }
 ],
 "entrega": [
  {
   "chave": "posts",
   "tipo": "lista"
  }
 ],
 "precisa": [
  {
   "tipo": "tabelas",
   "conexao": "posts",
   "acao": "ler"
  }
 ],
 "por_dentro": "consulta",
 "consulta": "select id,tema,publicado_em from post where cliente_id=:cliente order by publicado_em desc limit :quantidade",
 "limite": 50,
 "onde_roda": "servidor",
 "se_vazio": "seguir"
}
```

### Conexão por MCP

```json
{
 "peca": "conexao",
 "nome": "figma",
 "tipo": "mcp",
 "servico": "Figma",
 "segredo": "FIGMA_TOKEN",
 "acoes": [
  {
   "nome": "ler_arquivo",
   "efeito": "le"
  },
  {
   "nome": "criar_quadro",
   "efeito": "altera"
  },
  {
   "nome": "apagar_arquivo",
   "efeito": "sensivel",
   "bloqueada": true
  }
 ],
 "se_cair": "esperar"
}
```

### Conexão por API

```json
{
 "peca": "conexao",
 "nome": "frete",
 "tipo": "api",
 "servico": "Serviço de frete",
 "segredo": "FRETE_CHAVE",
 "acoes": [
  {
   "nome": "consultar",
   "efeito": "le",
   "endereco": "GET /frete",
   "envia": [
    {
     "chave": "cep",
     "tipo": "texto",
     "obrigatoria": true
    }
   ],
   "volta": [
    {
     "chave": "valor",
     "tipo": "numero"
    }
   ]
  },
  {
   "nome": "contratar",
   "efeito": "altera",
   "endereco": "POST /frete",
   "aceita_repeticao": false,
   "bloqueada": true
  }
 ],
 "se_cair": "passar_para_pessoa"
}
```

### Esquema Posts

```json
{
 "peca": "esquema",
 "nome": "posts",
 "categoria": "livre",
 "depende": [
  "clientes"
 ],
 "tabelas": [
  {
   "nome": "post",
   "campos": [
    {
     "nome": "cliente_id",
     "tipo": "referencia",
     "aponta": "cliente"
    },
    {
     "nome": "tema",
     "tipo": "texto",
     "obrigatorio": true
    },
    {
     "nome": "publicado_em",
     "tipo": "data"
    }
   ]
  }
 ],
 "consultas": [
  "ultimos_posts"
 ],
 "visoes": [
  "lista",
  "calendario"
 ]
}
```

### Pacote

```json
{
 "peca": "pacote",
 "nome": "agencia_exemplo",
 "versao": "1.0.0",
 "core_minimo": "2.0.0",
 "marca": "calculada ao fechar",
 "pecas": [
  {
   "peca": "esquema",
   "nome": "posts",
   "categoria": "livre",
   "depende": [
    "clientes"
   ],
   "tabelas": [
    {
     "nome": "post",
     "campos": [
      {
       "nome": "cliente_id",
       "tipo": "referencia",
       "aponta": "cliente"
      },
      {
       "nome": "tema",
       "tipo": "texto",
       "obrigatorio": true
      },
      {
       "nome": "publicado_em",
       "tipo": "data"
      }
     ]
    }
   ],
   "consultas": [
    "ultimos_posts"
   ],
   "visoes": [
    "lista",
    "calendario"
   ]
  },
  {
   "peca": "funcao",
   "nome": "ultimos_posts",
   "faz": "Traz os últimos posts de um cliente",
   "recebe": [
    {
     "chave": "cliente",
     "tipo": "referencia",
     "obrigatoria": true
    },
    {
     "chave": "quantidade",
     "tipo": "numero",
     "obrigatoria": true
    }
   ],
   "entrega": [
    {
     "chave": "posts",
     "tipo": "lista"
    }
   ],
   "precisa": [
    {
     "tipo": "tabelas",
     "conexao": "posts",
     "acao": "ler"
    }
   ],
   "por_dentro": "consulta",
   "consulta": "select id,tema,publicado_em from post where cliente_id=:cliente order by publicado_em desc limit :quantidade",
   "limite": 50,
   "onde_roda": "servidor",
   "se_vazio": "seguir"
  },
  {
   "peca": "processo",
   "nome": "post_estatico",
   "setor": "Marketing",
   "recebe": [
    {
     "chave": "tema",
     "tipo": "texto",
     "obrigatoria": true
    },
    {
     "chave": "cliente",
     "tipo": "referencia",
     "obrigatoria": false
    }
   ],
   "etapas": [
    {
     "apelido": "briefing",
     "nome": "Escrever o briefing",
     "quem": "agente",
     "recebe": {
      "tema": "{{recebe.tema}}",
      "cliente": "{{recebe.cliente}}"
     },
     "conexoes": {
      "tabelas": [
       {
        "conexao": "cliente",
        "acoes": [
         "ler"
        ]
       },
       {
        "conexao": "contato",
        "acoes": [
         "ler"
        ]
       }
      ]
     },
     "funcoes": [
      {
       "funcao": "ficha_do_cliente",
       "momento": "antes",
       "parametros": {
        "cliente": {
         "do_processo": "{{recebe.cliente}}"
        }
       },
       "obrigatoria": false,
       "se_vazio": "seguir"
      }
     ],
     "modelo": {
      "lista": [
       "claude_medio",
       "codex"
      ],
      "se_acabar": "trocar_depois_esperar"
     },
     "entrega": [
      {
       "chave": "texto",
       "tipo": "texto_longo"
      }
     ]
    },
    {
     "apelido": "legenda",
     "nome": "Escrever a legenda",
     "quem": "agente",
     "recebe": {
      "briefing": "{{briefing.texto}}"
     },
     "entrega": [
      {
       "chave": "legenda",
       "tipo": "texto_longo"
      }
     ],
     "compartilha": [
      "legenda"
     ]
    },
    {
     "apelido": "arte",
     "nome": "Montar a arte no Figma",
     "quem": "agente",
     "recebe": {
      "briefing": "{{briefing.texto}}",
      "legenda": "{{legenda.legenda}}",
      "modelo": "arquivo-modelo-do-figma"
     },
     "conexoes": {
      "arquivos": [
       {
        "conexao": "drive",
        "acoes": [
         "enviar"
        ]
       }
      ],
      "mcp": [
       {
        "conexao": "figma",
        "acoes": [
         "ler_arquivo",
         "criar_quadro"
        ]
       }
      ]
     },
     "entrega": [
      {
       "chave": "arquivos",
       "tipo": "arquivo"
      }
     ]
    },
    {
     "apelido": "revisao",
     "nome": "Revisão interna",
     "quem": "pessoa",
     "ponto": true,
     "recebe": {
      "arquivos": "{{arte.arquivos}}"
     },
     "entrega": [
      {
       "chave": "arquivos",
       "tipo": "arquivo"
      }
     ]
    }
   ]
  },
  {
   "peca": "processo",
   "nome": "avaliacao_do_cliente",
   "setor": "Atendimento",
   "recebe": [
    {
     "chave": "peca",
     "tipo": "arquivo",
     "obrigatoria": true
    }
   ],
   "etapas": [
    {
     "apelido": "enviar",
     "nome": "Enviar ao cliente",
     "quem": "pessoa",
     "recebe": {
      "peca": "{{recebe.peca}}"
     },
     "entrega": [
      {
       "chave": "enviado_em",
       "tipo": "data"
      }
     ]
    },
    {
     "apelido": "resposta",
     "nome": "Registrar a resposta",
     "quem": "pessoa",
     "ponto": true,
     "recebe": {},
     "entrega": [
      {
       "chave": "resposta",
       "tipo": "opcao"
      },
      {
       "chave": "comentario",
       "tipo": "texto_longo"
      }
     ]
    }
   ],
   "entrega": [
    {
     "chave": "comentario",
     "tipo": "texto_longo",
     "de": "resposta"
    }
   ],
   "resultados": [
    "aprovado",
    "mudanca_na_arte"
   ],
   "resultado_de": [
    "resposta",
    "resposta"
   ],
   "avalia": {
    "aprova_quando": [
     "aprovado"
    ]
   }
  },
  {
   "peca": "processo",
   "nome": "alteracao_de_arte",
   "setor": "Marketing",
   "recebe": [
    {
     "chave": "pedido",
     "tipo": "texto_longo",
     "obrigatoria": true
    },
    {
     "chave": "versao_anterior",
     "tipo": "arquivo",
     "obrigatoria": false
    }
   ],
   "etapas": [
    {
     "apelido": "ajustar",
     "nome": "Ajustar a arte no Figma",
     "quem": "agente",
     "recebe": {
      "pedido": "{{recebe.pedido}}"
     },
     "conexoes": {
      "arquivos": [
       {
        "conexao": "drive",
        "acoes": [
         "enviar"
        ]
       }
      ],
      "mcp": [
       {
        "conexao": "figma",
        "acoes": [
         "ler_arquivo",
         "criar_quadro"
        ]
       }
      ]
     },
     "entrega": [
      {
       "chave": "arquivos",
       "tipo": "arquivo"
      }
     ]
    }
   ]
  },
  {
   "peca": "processo",
   "nome": "publicar_post",
   "setor": "Marketing",
   "recebe": [
    {
     "chave": "arquivos",
     "tipo": "arquivo",
     "obrigatoria": true
    },
    {
     "chave": "legenda",
     "tipo": "texto_longo",
     "obrigatoria": true
    }
   ],
   "etapas": [
    {
     "apelido": "publicar",
     "nome": "Publicar",
     "quem": "pessoa",
     "recebe": {
      "arquivos": "{{recebe.arquivos}}",
      "legenda": "{{recebe.legenda}}"
     },
     "entrega": [
      {
       "chave": "link",
       "tipo": "link"
      }
     ]
    }
   ]
  },
  {
   "peca": "bloco",
   "nome": "post_para_cliente",
   "recebe": [
    {
     "chave": "tema",
     "tipo": "texto",
     "obrigatoria": true
    },
    {
     "chave": "cliente",
     "tipo": "referencia",
     "obrigatoria": true
    }
   ],
   "comeca_em": "criar",
   "comeca_com": [
    {
     "tipo": "manual"
    }
   ],
   "compartilhado": [
    {
     "chave": "legenda",
     "tipo": "texto_longo",
     "grava": [
      "criar"
     ],
     "le": [
      "publicar"
     ]
    }
   ],
   "nos": [
    {
     "id": "criar",
     "processo": "post_estatico"
    },
    {
     "id": "avaliar",
     "processo": "avaliacao_do_cliente",
     "avalia": "criar"
    },
    {
     "id": "alterar",
     "processo": "alteracao_de_arte",
     "versao_de": "criar"
    },
    {
     "id": "publicar",
     "processo": "publicar_post"
    }
   ],
   "ligacoes": [
    {
     "de": "criar",
     "resultado": "pronto",
     "para": "avaliar",
     "tipo": "termino_inicio",
     "folga_dias": 0,
     "passa": {
      "peca": "{{de.arquivos}}"
     }
    },
    {
     "de": "avaliar",
     "resultado": "mudanca_na_arte",
     "para": "alterar",
     "tipo": "termino_inicio",
     "folga_dias": 0,
     "passa": {
      "pedido": "{{de.comentario}}"
     }
    },
    {
     "de": "alterar",
     "resultado": "pronto",
     "para": "avaliar",
     "tipo": "termino_inicio",
     "folga_dias": 0,
     "passa": {
      "peca": "{{de.arquivos}}"
     }
    },
    {
     "de": "avaliar",
     "resultado": "aprovado",
     "para": "publicar",
     "tipo": "termino_inicio",
     "folga_dias": 0,
     "passa": {
      "arquivos": "{{aprovada.criar.arquivos}}",
      "legenda": "{{bloco.legenda}}"
     }
    }
   ]
  }
 ]
}
```

## Na versão 2.2: blocos com regras e uma receita

O lado de fora de dois blocos de uma agência, que o centralizador lê (`MOTOR.md` §11). Os processos de dentro são os do primeiro exemplo, mais dois que só aparecem pelo nome. Os dois passam no `formatos.schema.json`.

### Bloco Identidade visual

Só começa com o cliente, e ao terminar grava o fato `identidade_aprovada`, que vale para todos os pedidos dele.

```json
{
 "peca": "bloco",
 "nome": "identidade_visual",
 "recebe": [
  {
   "chave": "cliente",
   "tipo": "referencia",
   "obrigatoria": true
  }
 ],
 "comeca_em": "criar",
 "comeca_com": [
  {
   "tipo": "manual"
  }
 ],
 "nos": [
  {
   "id": "criar",
   "processo": "desenvolver_identidade"
  },
  {
   "id": "avaliar",
   "processo": "avaliacao_do_cliente",
   "avalia": "criar"
  },
  {
   "id": "alterar",
   "processo": "alteracao_de_arte",
   "versao_de": "criar"
  }
 ],
 "ligacoes": [
  {
   "de": "criar",
   "resultado": "pronto",
   "para": "avaliar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "peca": "{{de.arquivos}}"
   }
  },
  {
   "de": "avaliar",
   "resultado": "mudanca_na_arte",
   "para": "alterar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "pedido": "{{de.comentario}}"
   }
  },
  {
   "de": "alterar",
   "resultado": "pronto",
   "para": "avaliar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "peca": "{{de.arquivos}}"
   }
  }
 ],
 "regras": {
  "recebe": {
   "cliente": "{{assunto}}"
  },
  "ao_terminar_grava": {
   "fatos": [
    "identidade_aprovada"
   ]
  },
  "tempo_estimado_dias": 10
 }
}
```

### Bloco Agenda do mês

Precisa da identidade e da estratégia. Ao terminar, põe na lista um post para cada item da agenda, com a data como prazo final.

```json
{
 "peca": "bloco",
 "nome": "agenda_do_mes",
 "recebe": [
  {
   "chave": "cliente",
   "tipo": "referencia",
   "obrigatoria": true
  },
  {
   "chave": "identidade",
   "tipo": "json",
   "obrigatoria": true
  }
 ],
 "comeca_em": "planejar",
 "comeca_com": [
  {
   "tipo": "manual"
  }
 ],
 "nos": [
  {
   "id": "planejar",
   "processo": "planejar_agenda"
  }
 ],
 "ligacoes": [],
 "regras": {
  "precisa_de": [
   "identidade_aprovada",
   "estrategia_aprovada"
  ],
  "recebe": {
   "cliente": "{{assunto}}",
   "identidade": "{{fato.identidade_aprovada}}"
  },
  "ao_terminar_grava": {
   "fatos": [
    "agenda_aprovada"
   ],
   "itens": [
    {
     "bloco": "post_para_cliente",
     "para_cada": "posts",
     "passa": {
      "tema": "{{cada.tema}}",
      "cliente": "{{de.cliente}}"
     },
     "prazo_final": "{{cada.data}}"
    }
   ]
  },
  "tempo_estimado_dias": 2
 }
}
```

### Receita Social media

As linhas da tabela `mh_receita`. A estratégia e a identidade são feitas uma vez; a agenda, a cada período. Se o cliente já tem a identidade de um contrato anterior, ela fica como já atendida.

```json
[
 {
  "receita": "social_media",
  "bloco": "estrategia_de_conteudo",
  "por_periodo": false
 },
 {
  "receita": "social_media",
  "bloco": "identidade_visual",
  "por_periodo": false
 },
 {
  "receita": "social_media",
  "bloco": "agenda_do_mes",
  "por_periodo": true
 }
]
```
