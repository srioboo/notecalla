# Guía de contribución

Gracias por contribuir. Esta guía explica cómo proponer cambios para que el historial sea limpio
y las revisiones, rápidas.

<!-- Adapta las secciones marcadas con ✏️ al proyecto concreto. -->

## Resumen rápido

1. Abre una **issue** (o comenta en una existente).
2. Crea una **rama de tarea** desde `develop`: `tipo/<n-issue>-descripcion-corta`.
3. Haz **commits** siguiendo Conventional Commits y mantén la rama al día con `git rebase`.
4. Limpia los commits si hace falta, haz rebase sobre `develop` y abre un **PR a `develop`**.
5. Cuando `develop` esté lista, se abre un **PR de `develop` a `main`** y se fusiona con **Rebase and merge**.
6. Tras cada merge en `main`, se ejecuta `bash .github/sync-develop.sh`.

Las correcciones urgentes siguen un camino corto: rama `hotfix/*` desde `main` → PR a `main` → sincronizar `develop` (ver [sección 6](#6-correcciones-urgentes-hotfix)).

## 1. Issues

Todo cambio empieza con una issue, salvo correcciones triviales (erratas, enlaces rotos).

- Busca antes en las [issues existentes](../../issues) para no duplicar.
- Usa una de las plantillas: **🐛 Bug report** o **✨ Feature request**.
- Las issues nuevas llevan la etiqueta `triage`. Quien mantiene el repo la quita al revisarla y
  clasificarla, o añade `question`, `duplicate` o `wontfix` si corresponde.
- Si vas a trabajar en una issue, coméntalo o asígnatela para evitar trabajo duplicado.

### Etiquetas

| Etiqueta        | Uso                                             |
| --------------- | ----------------------------------------------- |
| `bug`           | Algo no funciona como debería                   |
| `enhancement`   | Nueva funcionalidad o mejora                    |
| `documentation` | Cambios en la documentación                     |
| `content`       | Contenido nuevo o editado (blogs/docs)          |
| `dependencies`  | Actualización de dependencias (Dependabot)      |
| `triage`        | Pendiente de revisar (se añade automáticamente) |
| `question`      | Se necesita más información                     |
| `duplicate`     | Ya existe una issue o PR igual                  |
| `wontfix`       | No se va a abordar                              |

Las etiquetas se definen en [`.github/labels.sh`](.github/labels.sh).

## 2. Ramas

| Rama           | Para qué                                            | Recibe cambios de                    |
| -------------- | --------------------------------------------------- | ------------------------------------ |
| `main`         | Lo publicado                                        | Solo PR desde `develop` o `hotfix/*` |
| `develop`      | Integración (rama por defecto). No se borra         | PR de ramas de tarea                 |
| `tipo/<n>-…`   | Una issue o tarea concreta (sale de `develop`)      | Tus commits                          |
| `hotfix/<n>-…` | Corrección urgente de lo publicado (sale de `main`) | Tus commits                          |

El historial es **lineal**: las ramas se actualizan siempre con `rebase`, nunca con `merge`.

### Crear una rama de tarea

```bash
git switch develop && git pull --rebase
git switch -c feat/12-login
```

Ejemplos: `feat/12-login`, `fix/34-error-build`, `docs/56-guia-instalacion`.
Los cambios pequeños pueden hacerse directamente en `develop`; nunca en `main`.

### Mantener la rama al día

Mientras trabajas, trae los cambios nuevos de `develop` con rebase:

```bash
git fetch origin
git rebase origin/develop
git push --force-with-lease   # solo si la rama ya estaba subida
```

Usa siempre `--force-with-lease` en lugar de `--force`: no sobrescribe cambios remotos que no tengas.

## 3. Commits

Sigue [Conventional Commits](https://www.conventionalcommits.org/es/):

```
<tipo>(<ámbito opcional>): <descripción en minúscula y en imperativo>
```

| Tipo                               | Cuándo usarlo                                                    |
| ---------------------------------- | ---------------------------------------------------------------- |
| `feat`                             | Nueva funcionalidad                                              |
| `fix`                              | Corrección de un bug                                             |
| `docs`                             | Solo documentación                                               |
| `content`                          | Contenido nuevo o editado                                        |
| `refactor`                         | Cambio de código sin cambiar el comportamiento                   |
| `test`                             | Añadir o corregir tests                                          |
| `chore`                            | Mantenimiento (dependencias, configuración...)                   |
| `ci`                               | Cambios en GitHub Actions u otra integración continua            |
| `perf`, `style`, `build`, `revert` | Ver la [especificación](https://www.conventionalcommits.org/es/) |

Ejemplos:

```
feat(auth): añadir inicio de sesión con GitHub
fix: corregir el cálculo de fechas en zona horaria UTC
docs: explicar cómo crear las etiquetas
```

Para un cambio incompatible, añade `!` tras el tipo (`feat!: ...`) y explícalo en el cuerpo con
`BREAKING CHANGE: ...`.

La Action **PR title** valida el título del PR, no cada commit. Si quieres validar los commits en
local, añade un hook `commit-msg` (p. ej. [commitlint](https://commitlint.js.org/) con Husky en
proyectos JavaScript) con los mismos tipos que `.github/workflows/pr-title.yml`.

## 4. Pull request a `develop`

Al terminar la tarea:

```bash
git fetch origin
git rebase -i origin/develop  # agrupa (squash) o reordena commits si el log quedó sucio
git push --force-with-lease
gh pr create                  # la base por defecto es develop
```

- Rellena la plantilla: descripción, `Closes #<n>`, tipo de cambio, cómo probarlo y checklist.
- El **título** debe seguir Conventional Commits. La Action **PR title** lo valida.
- Mantén los PR pequeños y centrados en una sola cosa.

### ✏️ Antes de abrir el PR

```bash
bun run check && bun run lint && bun run test && bun run build
```

### Cómo fusionar

| Método               | Cuándo                                                            |
| -------------------- | ----------------------------------------------------------------- |
| **Rebase and merge** | Ya limpiaste los commits en local y quieres conservarlos tal cual |
| **Squash and merge** | Prefieres un único commit; su mensaje será el título del PR       |

El merge commit está desactivado. La rama de tarea se borra tras el merge.

### Checks obligatorios

Los rulesets de `develop` y `main` exigen que pasen los jobs del CI (`.github/workflows/ci.yml`):
**Type check & lint**, **Unit tests**, **E2E tests** y **Dependency audit**. En `main` se exigen,
además, **Validar título** y **Origen del PR**.

- Un PR con algún check en rojo no se puede fusionar. Si un test falla de forma intermitente,
  relanza el job y abre una issue con los resultados de Playwright que sube el CI.
- En `develop` tampoco se puede hacer push directo de commits que no hayan pasado el CI, así que
  todo entra por PR. Solo los administradores del repo pueden saltarse la regla, para el push
  forzado de `sync-develop.sh` (ver la [sección 5](#5-publicar-pr-de-develop-a-main)).
- Si cambia el nombre de un job en `ci.yml`, hay que actualizarlo también en los rulesets
  (_Settings → Rules_). Si no, el check antiguo se queda esperando y bloquea todos los PR.

## 5. Publicar: PR de `develop` a `main`

Cuando los cambios de `develop` estén probados:

```bash
bash .github/sync-develop.sh  # solo hace algo si main tiene commits que develop no tiene
gh pr create --base main --head develop --title "chore(release): <versión o resumen>"
```

- Fusiona **siempre con Rebase and merge**. Un squash dejaría en `main` un commit que no existe en
  `develop` y las dos ramas divergerían.
- La Action **PR origen** rechaza los PR a `main` que no vengan de `develop` o de `hotfix/*`.
- **No borres `develop`** al fusionar (está protegida si el repo admite reglas de rama).

### Después de publicar

GitHub reescribe los commits al hacer _Rebase and merge_ (mismo contenido, distinto SHA), así que
`develop` y `main` aparecen como divergentes. Sincroniza `develop` justo después del merge:

```bash
bash .github/sync-develop.sh --dry-run  # opcional: muestra qué hará
bash .github/sync-develop.sh
```

El script hace `git rebase origin/main` sobre `develop`, que descarta los commits ya publicados y
conserva los nuevos, y lo sube con `--force-with-lease`. No hace nada si:

- tienes cambios sin confirmar o tu `develop` local tiene commits sin subir;
- el rebase da conflictos (lo deshace y te indica cómo resolverlo a mano);
- alguien ha subido a `develop` mientras tanto (el push se rechaza; vuelve a ejecutarlo).

Equivale a:

```bash
git switch develop && git fetch origin
git rebase origin/main
git push --force-with-lease
```

Si había ramas de tarea abiertas, ponlas al día después con `git rebase origin/develop`.

### Etiquetar la versión

Si el proyecto publica versiones, etiqueta `main` después del merge siguiendo
[SemVer](https://semver.org/lang/es/) (`vMAYOR.MENOR.PARCHE`):

```bash
git switch main && git pull --rebase
git tag -a v1.2.0 -m "v1.2.0"
git push origin v1.2.0
gh release create v1.2.0 --generate-notes   # opcional: Release con notas generadas
```

Un workflow con `on: push: tags: ['v*']` puede construir y adjuntar los artefactos (binarios,
imágenes Docker...) a partir del tag.

## 6. Correcciones urgentes (hotfix)

Para arreglar algo publicado **sin arrastrar a `main` lo que esté pendiente en `develop`**:

```bash
git fetch origin
git switch -c hotfix/45-error-login origin/main
# ... corrige y haz commit (fix: ...)
git push -u origin hotfix/45-error-login
gh pr create --base main --title "fix: corregir el error de login"
```

1. Fusiona el PR con **Rebase and merge** (es el único método que admite `main`). La rama se borra sola.
2. Lleva la corrección a `develop` **justo después**:

   ```bash
   bash .github/sync-develop.sh
   ```

   `develop` pasa a ser `main` (con la corrección) más sus commits pendientes de publicar.

3. **Las issues se cierran solas.** `Closes #<n>` solo actúa al fusionar en la rama por defecto
   (`develop`), así que para los hotfix lo hace la Action **Hotfix issues**: cierra las issues del
   `Closes #<n>`, comenta con el PR y quita `triage`. Si la Action fallara, ciérralas a mano con
   `gh issue close <n> --comment "Corregido en #<PR> (hotfix)"`.

4. Si el script avisa de **conflictos**, la corrección choca con algo de `develop`. Resuélvelo a mano:

   ```bash
   git switch develop && git pull --rebase
   git rebase origin/main      # resuelve, git add <fichero>, git rebase --continue
   git push --force-with-lease
   ```

5. Las ramas de tarea abiertas se ponen al día con `git rebase origin/develop`.

Usa `hotfix/*` solo para lo urgente; lo demás va por `develop`.

## 7. Revisión

- Si en el proyecto colabora más gente, pide revisión antes de fusionar.
- Responde a los comentarios con cambios o con una explicación; quien abrió el comentario lo resuelve.

## Estilo de código

El repositorio incluye un [`.editorconfig`](.editorconfig) (UTF-8, LF, indentación). Activa el
soporte de EditorConfig en tu editor; la mayoría lo trae de serie.

<!-- ✏️ Añade aquí linters, formateadores o convenciones propias del proyecto. -->
