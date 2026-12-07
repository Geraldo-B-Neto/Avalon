# Schemas do Sanity (referência)

Estes arquivos são para o **Sanity Studio** (projeto separado, ex.: `npm create sanity@latest`).
Copie `schemas/` para o Studio e registre `schemaTypes` em `sanity.config.js`.
Eles não são importados pelo front: o site só lê os dados via GROQ (`src/services/sanity.js`).

Os nomes de campos batem com o formato que o front espera (`src/data/mockContent.js`).
